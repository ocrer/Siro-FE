import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { createSpinner, showSpinner, hideSpinner } from '@syncfusion/ej2-angular-popups';

import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmarComponent } from 'src/app/modals/modal-confirmar/modal-confirmar.component';
import { FechaService } from 'src/app/services/fecha.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-listado',
  templateUrl: './listado.component.html',
  styleUrls: ['./listado.component.css']
})
export class ListadoComponent {

  constructor(private router: Router, private authService: AuthService){
    console.log(authService.esInterno());
    
    router.navigateByUrl('/inbox')
  }

  /*apiUrl = environment.apiUrl;

  convenios: Convenio[] = [];
  conveniosCount: number = 0;
  paginaConvenios: number = 1;

  cargandoPagina: boolean = false;
  ultimaPagina: boolean = false;

  constructor(private requestService: RequestService, private modalService: NgbModal, public fechaService: FechaService) {
  }

  ngOnInit() {
    this.requestService.getAllConvenios().subscribe({
      next: (convenios: { count: number, results: Convenio[] }) => {
        this.paginaConvenios = 1;
        this.conveniosCount = convenios.count;
        convenios.results.forEach(convenio => {
          convenio.esActivo = this.esActivo(convenio.fecha_vencimiento!);
        });
        convenios.results.sort((a, b) => b.id_convenio - a.id_convenio);
        this.convenios = convenios.results;
      },
      error: error => {
        const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });
        modalRef.componentInstance.titulo = "Error";
        modalRef.componentInstance.cuerpo = "Ocurrió un error al cargar los convenios, por favor vuelve a cargar la página o vuelve a iniciar sesión.";
        modalRef.componentInstance.isPositive = false;
        modalRef.componentInstance.mostrarBotones = false;
        modalRef.result.then(() => { }, dismiss => {
          //si es error de sesión, volver a login
        })
      }
    })
  }

  esUltimaPagina(): boolean {
    return Math.floor(this.conveniosCount / 10) + 1 <= this.paginaConvenios;
  }

  scrollPagina(event: any) {//detecta si se ha llegado al fondo, y manda a llamar la funcion para cargar más convenios
    if (event.target.offsetHeight + event.target.scrollTop >= event.target.scrollHeight && !this.esUltimaPagina()) {

      this.cargandoPagina = true;
      setTimeout(() => {
        createSpinner({ target: document.getElementById('spinner-pagina')!, width: "50px" });
        showSpinner((document as any).getElementById('spinner-pagina'));
      }, 10)
      this.getSiguientePagConvenios();
    }
  }

  getSiguientePagConvenios(): void {
    this.paginaConvenios++;
    this.requestService.getAllConvenios(this.paginaConvenios).subscribe({
      next: (convenios: { count: number, results: Convenio[] }) => {
        console.log(convenios);

        if (convenios.count != 0) this.conveniosCount == convenios.count;

        convenios.results.forEach(convenio => {
          convenio.esActivo = this.esActivo(convenio.fecha_vencimiento!);
          this.convenios.push(convenio)
        });
        this.convenios.sort((a, b) => b.id_convenio - a.id_convenio);
        hideSpinner((document as any).getElementById('spinner-pagina'));
        this.cargandoPagina = false;
      },
      error: error => {

      }
    })
  }

  esActivo(fechaV: string): boolean {
    return this.fechaService.getFecha(fechaV).getTime() > new Date().getTime()
  }

  abrirLinkConvenio(id: number) {//muestra el archivo cargado en una nueva pestaña
    window.open(this.apiUrl + "/sit/abrir_convenio/" + id + "/")
  }*/
}
