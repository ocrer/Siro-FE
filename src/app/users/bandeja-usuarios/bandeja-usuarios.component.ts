import { ChangeDetectorRef, Component, HostBinding, OnInit } from '@angular/core';
import { Subject, forkJoin, takeUntil } from 'rxjs';
import { UserResponse } from 'src/app/interface/usuario/usuario';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-bandeja-usuarios',
  templateUrl: './bandeja-usuarios.component.html',
  styleUrls: ['./bandeja-usuarios.component.scss']
})
export class BandejaUsuariosComponent implements OnInit {
  @HostBinding('class') class = 'd-flex flex-column flex-lg-row';

  solicitudesDeAprobacion: any[] = [];

  filtroTexto: string = '';
  usuariosInternosFiltrados: any[] = []; 
  usuariosSeleccionados: Map<string, boolean> = new Map();
  direcciones: any[] = [];
  renglones: any[] = [];
  //usuariosInternos: any[] = [];
  usuariosInternos: UserResponse | null = null;
  currentPage: number = 1;
  nextPage: number | null = null;
  previousPage: number | null = null;
  countPage: number = 1;
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();
  estadoFiltro: boolean = false;
  solicitudSeleccionada: any;
  
  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {

    
    this.isLoading = true;
    forkJoin({
      usuarios: this.userService.getUsuariosExternosP(1),
      direcciones: this.userService.getDireccionesUsuario(),
      renglones: this.userService.getRenglones(),
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: ({ usuarios, direcciones, renglones }) => {
        console.log(usuarios); 
        this.usuariosInternos = usuarios;
        this.previousPage = this.getPageNumberFromUrl(this.usuariosInternos.previous);
        this.nextPage = this.getPageNumberFromUrl(this.usuariosInternos.next);
        this.usuariosInternosFiltrados = usuarios.results;
        this.aplicarFiltro(true, 1);
        this.direcciones = direcciones;
        this.renglones = renglones;
        this.isLoading = false;
        this.cdr.detectChanges()
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges()
      }
    });
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  aplicarFiltro(estado: boolean, page: number): void {
    this.estadoFiltro = estado
    if(this.estadoFiltro == true){
      this.currentPage = 1;
    }
    else{
      console.log('next ',this.nextPage)
        this.currentPage =page
    }
     // Siempre vuelve a la primera p�gina al aplicar un nuevo filtro
    this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
  }
  // cargarSolicitudesDeAprobacion(): void {
  //   this.userService.getUsuariosFiltradosExtPendientes().subscribe({
  //     next: (solicitudes) => {
  //       this.solicitudesDeAprobacion = solicitudes;
  //     },
  //     error: (error) => console.error(error)
  //   });
  // }

  getUsuariosFiltrados(filtroTexto: string, pagina: number): void {
    console.log(pagina)
    this.isLoading = true;
    this.userService.getUsuariosFiltradosExtPendientes(filtroTexto, pagina).subscribe({
      next: (data) => {
        this.usuariosInternos = data;
        this.usuariosInternosFiltrados = data.results;
        this.countPage = Math.ceil(data.count / 10);
        this.nextPage = data.next ? this.getPageNumberFromUrl(data.next) : null;
        console.log(this.nextPage)
        this.previousPage = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getUsuarios(page: number){
    this.isLoading = true;
    this.cdr.detectChanges();
    this.aplicarFiltro(false,page);
    this.userService.getUsuariosExternosP(page).subscribe(data => {
      
      // this.usuariosInternos = data;
      this.countPage = Math.ceil(data.count / 10);
      this.currentPage = page;
      this.nextPage = this.getPageNumberFromUrl(data.next);
      
      this.previousPage = this.currentPage - 1;
      console.log(data.previous);
      console.log('aqui 1', page)
      this.aplicarFiltro(false,page);
      this.isLoading = false; // Restablece el estado de carga
      this.cdr.detectChanges(); // Forza la detecci�n de cambios aqu� para asegurar que la vista se actualice
    }, error => {
      console.error(error);
      this.isLoading = false;
      this.cdr.detectChanges(); // Tambi�n forza la detecci�n de cambios en caso de error
    });
  }
  
  getPageNumberFromUrl(url: string | null): number | null {
    if (!url) return null;
    const match = url.match(/[?&]page=(\\d+)/);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
    return null;
  }
  
  getSearchFromUrl(url: string | null): number | null {
    if (!url) return null;
    const match = url.match(/[?&]search=(\\d+)/);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
    return null;
  }

  seleccionarSolicitud(solicitud: any): void {
    this.solicitudSeleccionada = { ...solicitud };
    console.log(this.solicitudSeleccionada)
  }

  onSolicitudActualizada(solicitudActualizada: any): void {
    const index = this.usuariosInternosFiltrados.findIndex(s => s.customuser_id === solicitudActualizada.customuser_id);
    if (index !== -1) {
      this.usuariosInternosFiltrados[index] = solicitudActualizada;
      this.cdr.detectChanges(); 
    }
  }
}
