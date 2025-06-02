import { Component, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, forkJoin } from 'rxjs';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { createSpinner, showSpinner, hideSpinner } from '@syncfusion/ej2-angular-popups';

import { environment } from 'src/environments/environment';

//import { CoberturaServicio, Documento, Servicio, SolicitudJoin, TipoEstado, TiposDocumento, Usuario } from 'src/app/models/db-models/DB-models.model';
import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmarComponent } from 'src/app/modals/modal-confirmar/modal-confirmar.component';
import { FechaService } from 'src/app/services/fecha.service';
import { AuthService } from 'src/app/services/auth.service';
import { ModalNotaComponent } from 'src/app/modals/modal-nota/modal-nota.component';
import { GanttData } from 'src/app/models/gantt-data.model';
import { GanttService } from 'src/app/services/gantt.service';



@Component({
  selector: 'app-inbox-direccion',
  templateUrl: './inbox-registrador.component.html',
  styleUrls: ['./inbox-registrador.component.css']
})
export class InboxRegistradorComponent {/*

  vista: number;

  apiUrl = environment.apiUrl;

  innerWidth: number = window.innerWidth;//para control de tamaño de pantalla
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.innerWidth = event.target.innerWidth;
  }

  //tiposEstado: TipoEstado[] = [];
  //direcciones: Direccion[] = [];
  usuarios: Usuario[] = [];

  panelColapsado = false;
  cargandoBandeja = false;
  renderPanel = true;

  //convenios: { estado: Estado, convenio?: Convenio }[] = [];
  tramites: SolicitudJoin[] = [];
  tramitesAprobados: SolicitudJoin[] = [];
  tramitesCertificado: SolicitudJoin[] = [];
  coberturaServicios: CoberturaServicio[] = [];
  tiposDocumento: TiposDocumento[] = [];
  tiposEstado: TipoEstado[] = [];

  conveniosCount: number = 0;
  paginaConvenios: number = 1;

  cargandoPagina: boolean = false;
  ultimaPagina: boolean = false;

  tramiteActual?: SolicitudJoin;
  serviciosActual: Servicio[] = [];
  documentosActual: Documento[] = [];

  formSubmitted: boolean = false;

  ganttData: GanttData;//variables para syncfusion
  mostrarGantt: boolean = false;

  constructor(public fechaService: FechaService, private authService: AuthService, private requestService: RequestService, private modalService: NgbModal, private fb: FormBuilder, private ganttService: GanttService) {
    this.ganttData = ganttService.getSettings()

    this.vista = 0;
  }

  ngOnInit() {
    let user: Usuario = {
      id: 1,
      username: 'gabriortuno',
      first_name: 'Gabriela',
      last_name: 'Ortuño',
      permisos: ['a'],
      groups: [1,2],
      denominacion: 'Almacenes Trébol SA',
      nombre_representante: 'Gabriela Ortuño',
      dpi: 120034005670101,
      nit: 11223344556,
      direccion: '4a Ave B 15-23, Zona 10',
      email: 'trebol@almacenes.com',
      telefono_fijo: 11223344,
      telefono_movil: 99887766
    }
    this.usuarios.push(user)
    let user2: Usuario = {
      id: 2,
      username: 'rodmartinez',
      first_name: 'Rodolfo',
      last_name: 'Martínez',
      permisos: ['a'],
      groups: [1,2],
      denominacion: 'Patos sociedad anónima',
      nombre_representante: 'Rodolfo Martínez',
      dpi: 120034005670101,
      nit: 11223344556,
      direccion: '4a Ave B 15-23, Zona 10',
      email: 'patos@gmail.com',
      telefono_fijo: 11223344,
      telefono_movil: 99887766
    }
    this.usuarios.push(user2)

    this.cargandoBandeja = true;
    setTimeout(() => {
      createSpinner({ target: document.getElementById('spinner-bandeja')!, width: "60px" });
      showSpinner((document as any).getElementById('spinner-bandeja'));
    }, 50);
    this.getDataInicial();
  }

  actualizar() {
    this.cargandoBandeja = true;
    this.panelColapsado = true;
    setTimeout(() => {
      createSpinner({ target: document.getElementById('spinner-bandeja')!, width: "60px" });
      showSpinner((document as any).getElementById('spinner-bandeja'));
    }, 50);

    setTimeout(() => {
      if (this.tramiteActual) {
        this.getDataInicial(this.tramiteActual.id_solicitud);
      } else {
        this.getDataInicial();
      }
    }, 300);
  }

  getDataInicial(id?: number) {
    this.mostrarGantt = false;
    this.ganttData.dataSource = undefined;
    this.tramiteActual = undefined;
    this.tramites = [];
    this.tramitesAprobados = [];
    this.tramitesCertificado = [];

    const solicitudes$ = this.requestService.getSolicitudJoin(1);
    const solicitudesAprobadas$ = this.requestService.getSolicitudJoin(9);
    const solicitudesCertificado$ = this.requestService.getSolicitudJoin(11);
    const coberturaServicio$ = this.requestService.getCoberturaServicio();
    const tiposDocumento$ = this.requestService.getTiposDocumento();
    const tiposEstado$ = this.requestService.getTiposEstado();

    forkJoin({
      solicitudesJoin: solicitudes$,
      solicitudesAprobadasJoin: solicitudesAprobadas$,
      solicitudesCertificadoJoin: solicitudesCertificado$,
      coberturaServicio: coberturaServicio$,
      tiposDocumento: tiposDocumento$,
      tiposEstado: tiposEstado$
    }).subscribe({
      next: ({ solicitudesJoin, solicitudesAprobadasJoin, solicitudesCertificadoJoin, coberturaServicio, tiposDocumento, tiposEstado }) => {
        this.tramites = solicitudesJoin;
        this.tramites.forEach(tramite => {
          tramite.usuario = this.usuarios.find(u => u.id == tramite.id_usuario);
        });
        this.tramites.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

        this.tramitesAprobados = solicitudesAprobadasJoin;
        this.tramitesAprobados.forEach(tramite => {
          tramite.usuario = this.usuarios.find(u => u.id == tramite.id_usuario);
        });
        this.tramitesAprobados.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

        this.tramitesCertificado = solicitudesCertificadoJoin;
        this.tramitesCertificado.forEach(tramite => {
          tramite.usuario = this.usuarios.find(u => u.id == tramite.id_usuario);
        });
        this.tramitesCertificado.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

        this.coberturaServicios = coberturaServicio;
        

        this.tiposDocumento = tiposDocumento;

        

        this.tiposEstado = tiposEstado;

        let tramite = this.tramites.find(tram => tram.id_solicitud == id);
        if (tramite) {
          this.setTramite(tramite);
        }else{
          this.expandirPanel();
        }

        hideSpinner((document as any).getElementById('spinner-bandeja'));
        this.cargandoBandeja = false;
      },
      error: error => {
        // Handle error
      }
    });
  }

  setVista(vista: number){
    this.vista = vista;
  }

  scrollPagina(event: any) {//detecta si se ha llegado al fondo, y manda a llamar la funcion para cargar más convenios
    if (event.target.offsetHeight + event.target.scrollTop >= event.target.scrollHeight /*&& !this.esUltimaPagina()) {
    }
  }

  setTramite(elemento: SolicitudJoin) {
    
    this.tramiteActual = elemento;

    this.requestService.getEstadoSolicitud(this.tramiteActual.id_solicitud).subscribe({
      next: data => {
        this.tramiteActual!.estados = data;

        this.ganttData.dataSource = this.ganttService.parseData(this.tramiteActual!.estados!, this.tiposEstado, this.usuarios);
        console.log(this.ganttData.dataSource);
        
        this.expandirPanel();
      },
      error: error => {
        //modal error
      }
    })
  }

  colapsarTramite(elemento: any) {
    this.panelColapsado = true;
    if (!this.tramiteActual) {
      this.setTramite(elemento);
    } else {
      setTimeout(() => {
        this.renderPanel = false;
        this.setTramite(elemento);
      }, 250);
    }
  }

  getNombreCobertura(id: number): string {
    return this.coberturaServicios.find(cob => cob.id_cobertura == id)!.nombre
  }

  getTipoDocumento(id: number): string {
    return this.tiposDocumento.find(tipo => tipo.id_tipo == id)!.nombre
  }

  getTipoEstado(id: number): string {

    return this.tiposEstado.find(tipo => tipo.id_tipo == id)!.nombre
  }

  modalEnviar() {
    const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });//llamar modal exito
    modalRef.componentInstance.titulo = "Enviar expediente";
    modalRef.componentInstance.cuerpo = "¿Trasladar expediente?";
    modalRef.componentInstance.isPositive = true;
    modalRef.componentInstance.mostrarBotones = true;
    modalRef.result.then((close) => {
      this.formSubmitted = true;
      setTimeout(() => {
        createSpinner({ target: document.getElementById('spinner-submit')!, width: "70px" });
        showSpinner((document as any).getElementById('spinner-submit'));
      }, 50)

      this.requestService.postEstado({ tipo: this.tramiteActual!.estado.tipo + 1, id_solicitud: this.tramiteActual!.id_solicitud, id_usuario: 1 }).subscribe({
        next: response => {
          this.actualizar()
          this.formSubmitted = false;
        },
        error: error => {
          //modal error
        }
      })

    }, dismiss => { })
  }

  modalDevolver() {
    const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });//llamar modal exito
    modalRef.componentInstance.titulo = "Devolver expediente";
    modalRef.componentInstance.cuerpo = "¿Devolver expediente?";
    modalRef.componentInstance.isPositive = true;
    modalRef.componentInstance.mostrarBotones = true;
    modalRef.result.then((close) => {
      this.formSubmitted = true;
      setTimeout(() => {
        createSpinner({ target: document.getElementById('spinner-submit')!, width: "70px" });
        showSpinner((document as any).getElementById('spinner-submit'));
      }, 50)

      this.requestService.postEstado({ tipo: this.tramiteActual!.estado.tipo - 1, id_solicitud: this.tramiteActual!.id_solicitud, id_usuario: 1}).subscribe({
        next: response => {
          this.actualizar()
          this.formSubmitted = false;
        },
        error: error => {
          //modal error
        }
      })

    }, dismiss => { })
  }

  modalNota(){
    const modalRef = this.modalService.open(ModalNotaComponent, { centered: true });
    modalRef.componentInstance.tramite = this.tramiteActual;
    modalRef.result.then((close) => {
      this.actualizar();
    }, dismiss => { })
  }

  expandirPanel() {
    this.renderPanel = true;
    setTimeout(() => {
      this.panelColapsado = false;
    }, 10);
  }*/
}
