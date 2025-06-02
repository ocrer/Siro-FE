import { ChangeDetectorRef, Component } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from "@angular/material/dialog";
import { Subject, forkJoin, switchMap, takeUntil } from 'rxjs';
import { UserResponse } from 'src/app/interface/usuario/usuario';
import { Toast } from 'src/app/models/swal.config';
import { AuthService } from 'src/app/services/auth.service';
import { UserService } from 'src/app/services/user.service';
import { UserFormComponent } from "../user-form/user-form.component";

@Component({
  selector: 'app-user-list',
  styleUrls: ['./user-list.component.scss'],
  templateUrl: './user-list.component.html',
})
export class UserListComponent {

  activeTab: 'internos' | 'eliminados' = 'internos';
  
  filtroTexto: string = '';
  usuariosInternosFiltrados: any[] = [];
  usuariosFiltrados: any[] = []; 
  usuariosSeleccionados: Map<string, boolean> = new Map();
  direcciones: any[] = [];
  renglones: any[] = [];
  grupos: any[] = [];
  usuariosInternos: UserResponse | null = null;
  currentPage: number = 1;
  currentPageInternos: number = 1;
  currentPageEliminados: number = 1;
  nextPage: number | null = null;
  previousPage: number | null = null;
  estadoFiltro: boolean = false;
  countPage: number = 1;
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private dialog: MatDialog,
    private userService: UserService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAllData(): void {
    this.isLoading = true;
    forkJoin({
      direcciones: this.userService.getDireccionesUsuario(),
      renglones: this.userService.getRenglones(),
      grupos: this.userService.getAuthGroups(),
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: ({ direcciones, renglones, grupos }) => {
        this.direcciones = direcciones;
        this.renglones = renglones;
        this.grupos = grupos;
        this.getUsuariosForTab(this.activeTab, 1).subscribe({
          next: (usuarios) => {
            this.usuariosInternos = usuarios;
            this.mapUsuarios();
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error loading users:', error);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  mapUsuarios(): void {
    if (this.usuariosInternos) {
      this.usuariosFiltrados = this.mapDireccionUsuarios(this.usuariosInternos.results, this.direcciones);
      this.usuariosFiltrados = this.mapGrupoUsuarios(this.usuariosFiltrados, this.grupos);
      this.countPage = Math.ceil(this.usuariosInternos.count / 10);
      this.nextPage = this.getPageNumberFromUrl(this.usuariosInternos.next);
      this.previousPage = this.getPageNumberFromUrl(this.usuariosInternos.previous);
      if (this.previousPage === null && this.currentPage > 1) {
        this.previousPage = this.currentPage - 1;
      }
      console.log('Total pages:', this.countPage);
      console.log('Next page:', this.nextPage);
      console.log('Previous page:', this.previousPage);
    }
  }

  openUserForm() {
    const config: MatDialogConfig = {
      disableClose: true,
      panelClass: 'panel-user-form',
      data: { type: 'IN'}
    };

    const dialog: MatDialogRef<UserFormComponent> = this.dialog.open(UserFormComponent, config);
    dialog.componentInstance.actionCompleted.subscribe((result: string) => {
      if (result === 'completed') {
        this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
        Toast.fire({
          icon: 'success',
          title: 'Usuario creado correctamente.'
        });
        dialog.close();
      } else {
        Toast.fire({
          icon: 'error',
          title: 'Error al crear el usuario.'
        });
      }
    });
  }

  // openEditUserForm(selectedUser: any, type: string) {
  //   const config: MatDialogConfig = {
  //     disableClose: true,
  //     panelClass: 'panel-user-form',
  //     data: { user: selectedUser, type: 'IN'}
  //   };
  //   console.log(`selectedUser, type: ${selectedUser}, ${type}`);
  //   const dialog: MatDialogRef<UserFormComponent> = this.dialog.open(UserFormComponent, config);
  //   dialog.componentInstance.actionCompleted.subscribe((result: string) => {
  //     if (result === 'completed') {
  //       this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
  //       Toast.fire({
  //         icon: 'success',
  //         title: 'Información de usuario ha sido modificada.'
  //       });
  //       dialog.close();
  //     } else {
  //       Toast.fire({
  //         icon: 'error',
  //         title: 'Error al modificar la información del usuario.'
  //       });
  //     }
  //   });
  // }

  openEditUserForm(selectedUser: any) {
    console.log(`selectedUser: ${selectedUser}`);
    const config: MatDialogConfig = {
      disableClose: true,
      panelClass: 'panel-user-form',
      data: { user: selectedUser, type: 'IN' } // Pass the user data here
    };
    const dialog: MatDialogRef<UserFormComponent> = this.dialog.open(UserFormComponent, config);
    dialog.componentInstance.actionCompleted.subscribe((result: string) => {
      if (result === 'completed') {
        this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
        Toast.fire({
          icon: 'success',
          title: 'Información de usuario ha sido modificada.'
        });
        dialog.close();
      } else {
        Toast.fire({
          icon: 'error',
          title: 'Error al modificar la información del usuario.'
        });
      }
    });
    this.usuariosSeleccionados.clear()
  } 

  loadDirecciones() {
    this.userService.getDireccionesUsuario().subscribe({
      next: (data) => {
        this.direcciones = data;
      },
      error: (error) => console.error(error)
    });
  }

  loadRenglones() {
    this.userService.getRenglones().subscribe({
      next: (data) => {
        this.renglones = data;
      },
      error: (error) => console.error(error)
    });
  }

  loadAuthGroups() {
    this.userService.getAuthGroups().subscribe({
      next: (data) => {
        this.grupos = data;
      },
      error: (error) => console.error(error)
    });
  }

  private mapDireccionUsuarios(usuarios, direcciones): any[] {
    return usuarios.map(usuario => {
      const direccion = direcciones.find(d => d.direccion_id === Number(usuario.direccion_id));
      if (direccion) {
        usuario.direccion_descripcion = direccion.descripcion;
      } else {
        usuario.direccion_descripcion = 'No disponible';
        console.log(`No matching direccion found for usuario with direccion_id: ${usuario.direccion_id}`);
      }
      return usuario;
    });
  }
  
  // private mapGrupoUsuarios(usuarios, grupos): any[] {
  //   return usuarios.map(usuario => {
  //     const grupo = grupos.find(g => g.id === Number(usuario.Group));
  //     if (grupo) {
  //       usuario.grupo_descripcion = grupo.name;
  //     } else {
  //       usuario.grupo_descripcion = 'No disponible';
  //       console.log(`No matching group found for usuario with id: ${usuario.Group}`);
  //     }
  //     return usuario;
  //   });
  // }

  private mapGrupoUsuarios(usuarios, grupos): any[] {
    return usuarios.map(usuario => {
      usuario.grupo_descripcion = usuario.Groups && Array.isArray(usuario.Groups) ? 
        usuario.Groups.map(roleId => {
          const grupo = grupos.find(g => g.id === Number(roleId));
          return grupo ? grupo.name : 'No disponible';
        }).join(', ') : 'No disponible';
      return usuario;
    });
  }
  
  getUsuarios(page: number){
    this.isLoading = true;
    console.log('Fetching users for page:', page);

    if (this.activeTab === 'internos') {
      this.currentPageInternos = page;
    } else {
      this.currentPageEliminados = page;
    }

    const service = this.getUsuariosForTab(this.activeTab, page);

    service.subscribe(data => {
      this.usuariosInternos = data;
      this.usuariosFiltrados = this.mapDireccionUsuarios(data.results, this.direcciones);
      this.usuariosFiltrados = this.mapGrupoUsuarios(data.results, this.grupos);
      this.countPage = Math.ceil(data.count / 10);

      // Use tab-specific currentPage for display
      this.currentPage = this.activeTab === 'internos' ? this.currentPageInternos : this.currentPageEliminados;
      this.nextPage = this.getPageNumberFromUrl(data.next);
      this.previousPage = this.getPageNumberFromUrl(data.previous);

      console.log('User data:', {
        count: data.count,
        next: this.nextPage,
        previous: this.previousPage,
        currentPage: this.currentPage,
        countPage: this.countPage
      });
      this.isLoading = false;
      this.cdr.detectChanges();
    }, error => {
      console.error("Failed to load data", error);
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }
 
  transformarEstatus(estatus: string): string {
    switch (estatus) {
      case 'P':
        return 'Pendiente';
      case 'A':
        return 'Activo';
      case 'D':
        return 'Desactivado';
      default:
        return estatus;
    }
  }
  
  aplicarFiltro(estado: boolean, page: number): void {
    this.isLoading = true;
    console.log('Applying filter with state:', estado, 'and page:', page);
    this.estadoFiltro = estado;
    if (this.estadoFiltro) {
      this.currentPage = 1;
    } else {
      console.log('Next page:', this.nextPage);
      this.currentPage = page;
    }
    const service = this.activeTab === 'internos' ? this.userService.getUsuariosFiltrados(this.filtroTexto, this.currentPage) : this.userService.getUsuariosFiltradosIntEliminados(this.filtroTexto, this.currentPage);

    service.subscribe(data => {
      this.usuariosFiltrados = data.results;
      this.mapUsuarios();
      console.log('Filtered data:', data);
      this.countPage = Math.ceil(data.count / 10);
      this.nextPage = this.getPageNumberFromUrl(data.next);
      this.previousPage = this.getPageNumberFromUrl(data.previous);
      console.log('Filtered user data:', {
        count: data.count,
        next: this.nextPage,
        previous: this.previousPage,
        currentPage: this.currentPage,
        countPage: this.countPage
      });
      this.isLoading = false;
      this.cdr.detectChanges();
    }, error => {
      console.error("Failed to filter data", error);
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }
  
  getUsuariosFiltrados(filtroTexto: string, pagina: number): void {
    console.log('Fetching filtered users for page:', pagina);
    this.isLoading = true;
    this.userService.getUsuariosFiltrados(filtroTexto, pagina).subscribe({
      next: (data) => {
        this.usuariosInternos = data;
        this.usuariosFiltrados = data.results;
        this.mapUsuarios();
        this.countPage = Math.ceil(data.count / 10);
        this.nextPage = data.next ? this.getPageNumberFromUrl(data.next) : null;
        this.previousPage = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
        console.log('Filtered user data:', {
          count: data.count,
          next: this.nextPage,
          previous: this.previousPage,
          currentPage: this.currentPage,
          countPage: this.countPage
        });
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
  
  getUsuariosFiltradosIntEliminados(filtroTexto: string, pagina: number): void {
    console.log('Fetching filtered deleted users for page:', pagina);
    this.isLoading = true;
    this.userService.getUsuariosFiltradosIntEliminados(filtroTexto, pagina).subscribe({
      next: (data) => {
        this.usuariosInternos = data;
        this.usuariosFiltrados = data.results;
        this.mapUsuarios();
        this.countPage = Math.ceil(data.count / 10);
        this.nextPage = data.next ? this.getPageNumberFromUrl(data.next) : null;
        this.previousPage = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
        console.log('Filtered deleted user data:', {
          count: data.count,
          next: this.nextPage,
          previous: this.previousPage,
          currentPage: this.currentPage,
          countPage: this.countPage
        });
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

  toggleUsuarioSeleccionado(usuario: any, event: Event) {
    const element = event.target as HTMLInputElement;
    const isChecked = element.checked; 
    
    if (isChecked) {
      this.usuariosSeleccionados.set(usuario.id, isChecked);
      console.log(`tipo usuario: ${usuario.tipo_cuenta}`);
    } else {
      this.usuariosSeleccionados.delete(usuario.id); 
    }
    console.log('Selected users:', this.usuariosSeleccionados);
  }
  
  limpiarSeleccion() {
    this.usuariosSeleccionados.clear(); 
    this.cdr.detectChanges(); 
  }

  activarUsuariosSeleccionados(): void {
    this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
      if (isSelected) {
        this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
          const userData = { 
            status: "A", 
            customUser_id: customUserId, 
            is_active: true,
            dpi: user.dpi,
            passport: user.passport,
          };
          this.userService.patchCustomUser(Number(customUserId), userData).pipe(
            switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
          ).subscribe({
            next: (response) => {
              console.log(`Usuario con ID ${customUserId} ha sido activado.`, response);
              this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
              Toast.fire({
                icon: 'success',
                title: 'Usuario activado correctamente.'
              });
            },
            error: (error) => {
              console.error(`Error al reactivar el usuario con ID ${customUserId}`, error);
              Toast.fire({
                icon: 'error',
                title: 'Error al reactivar el usuario.'
              });
            }
          });
        });
      }
    });
    this.cdr.detectChanges();
    this.limpiarSeleccion();
  }

  desactivarUsuariosSeleccionados(): void {
    this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
      if (isSelected) {
        this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
          const userData = { 
            status: "D", 
            customUser_id: customUserId, 
            is_active: false,
            dpi: user.dpi,
            passport: user.passport,
          };
          this.userService.patchCustomUser(Number(customUserId), userData).pipe(
            switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
          ).subscribe({
            next: (response) => {
              console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
              this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
              Toast.fire({
                icon: 'success',
                title: 'Usuario desactivado correctamente.'
              });
            },
            error: (error) => {
              console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
              Toast.fire({
                icon: 'error',
                title: 'Error al desactivar el usuario.'
              });
            }
          });
        });
      }
    });
    this.cdr.detectChanges();
    this.limpiarSeleccion();
  }

  eliminarCustomUsuariosSeleccionados(): void {
    this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
      if (isSelected) {
        this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
          const userData = { 
            status: "E", 
            customUser_id: customUserId, 
            is_active: false,
            dpi: user.dpi,
            passport: user.passport,
          };
          this.userService.patchCustomUser(Number(customUserId), userData).pipe(
            switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
          ).subscribe({
            next: (response) => {
              console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
              this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
              Toast.fire({
                icon: 'success',
                title: 'Usuario eliminado correctamente.'
              });
            },
            error: (error) => {
              console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
              Toast.fire({
                icon: 'error',
                title: 'Error al eliminar el usuario.'
              });
            }
          });
        });
      }
    });
    this.cdr.detectChanges();
    this.limpiarSeleccion();
  }

  reactivarUsuariosSeleccionados(): void {
    this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
      if (isSelected) {
        this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
          const userData = { 
            status: "A", 
            customUser_id: customUserId, 
            is_active: true,
            dpi: user.dpi,
            passport: user.passport,
          };
          this.userService.patchCustomUser(Number(customUserId), userData).pipe(
            switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
          ).subscribe({
            next: (response) => {
              console.log(`Usuario con ID ${customUserId} ha sido reactivado.`, response);
              this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
              Toast.fire({
                icon: 'success',
                title: 'Usuario reactivado correctamente.'
              });
            },
            error: (error) => {
              console.error(`Error al reactivar el usuario con ID ${customUserId}`, error);
              Toast.fire({
                icon: 'error',
                title: 'Error al reactivar el usuario.'
              });
            }
          });
        });
      }
    });
    this.cdr.detectChanges();
    this.limpiarSeleccion();
  }

  getPageNumberFromUrl(url: string | null): number | null {
    console.log('URL received:', url);
    if (!url) return null; // If the URL is null, return 1 to go to the first page
    const match = url.match(/[?&]page=(\d+)/);
    console.log('Match result:', match);
    if (match && match[1]) {
      const pageNumber = parseInt(match[1], 10);
      console.log('Extracted page number:', pageNumber, 'from URL:', url);
      return pageNumber;
    }
    console.log('No page number found in URL:', url);
    return 1;
  }
  

  toggleTab(tab: 'internos' | 'eliminados'): void {
    this.activeTab = tab;

    this.currentPage = tab === 'internos' ? this.currentPageInternos : this.currentPageEliminados;
    
    this.getUsuarios(this.currentPage);
  }

  getUsuariosForTab(tab: 'internos' | 'eliminados', page: number) {
    return tab === 'internos' ? this.userService.getUsuariosInternosActivosYPendientes(page)
                              : this.userService.getUsuariosInternosEliminados(page);
  }

  getSelectedUser(): any {
    const selectedUserId = Array.from(this.usuariosSeleccionados.keys())[0];
    return this.usuariosFiltrados.find(usuario => usuario.id === selectedUserId);
  }
  

  loadUsers(): void {
    this.isLoading = true;
    const service = this.activeTab === 'internos' ? this.userService.getUsuariosInternosActivosYPendientes(this.currentPage) : this.userService.getUsuariosInternosEliminados(this.currentPage);

    service.subscribe(data => {
      this.usuariosFiltrados = data.results;
      this.isLoading = false;
      this.cdr.detectChanges();
    }, error => {
      console.error("Failed to load data", error);
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }

  
}
