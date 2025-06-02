import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RequestService } from 'src/app/services/request.service';

import { createSpinner, showSpinner, hideSpinner } from '@syncfusion/ej2-angular-popups';
import { ModalConfirmarComponent } from 'src/app/modals/modal-confirmar/modal-confirmar.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { animate, style, transition, trigger } from '@angular/animations';
import { StepModel, Stepper, StepperComponent } from '@syncfusion/ej2-angular-navigations';
import { CoberturaServicio, Documento, Servicio, Solicitud, SolicitudArrendamientoForm, SolicitudForm, Usuario } from 'src/app/models/db-models/DB-models.model';
import { Observable, forkJoin } from 'rxjs';
import { AuthService } from 'src/app/services/auth.service';
import { ModalConfirmar, Toast } from 'src/app/models/swal.config';


@Component({
  selector: 'app-registro-convenios',
  animations: [
    trigger(
      'animacionEntrada',
      [
        transition(
          ':enter', [
          style({ opacity: 0 }),
          animate('700ms', style({ 'opacity': 1 }))
        ]
        ),
        transition(
          ':leave', [
          style({ 'opacity': 1 }),
          animate('200ms', style({ 'opacity': 0 })),
        ]
        )]
    )
  ],
  templateUrl: './registro-convenios.component.html',
  styleUrls: ['./registro-convenios.component.css']
})
export class RegistroConveniosComponent {/*

  usuario?: Usuario

  formSubmitted = false;
  form: FormGroup;
  contacto: FormGroup;
  datosServicio: FormGroup;

  siteUrl = location.protocol + '//' + location.host

  stepActivo: number = 0;

  diagramaRed?: File;

  coberturaServicios: CoberturaServicio[] = [];
  servicios: Servicio[] = [];

  documentos: { tipo: number, archivo: File }[] = []
  //1  dpi solicitante
  //2 dpi fiador
  //3 copia de la escritura
  //4 copia de planos de ubicación
  //5 copia de planos de localización
  //6 copia de boleta de pago de inspeccion de campo

  //7 copia simple legalizada de la SA
  //8 copia legalizada del acta nombramiento representante
  //9 copia insgripcion representante en registro merc
  //10 documento aprobación de la entidad para solicitar arrend
  //11 copia patente de comercio de sociedad
  //12 copia patente de comercio de empresa

  files: File[] = [];

  constructor(private fb: FormBuilder, private requestService: RequestService, private modalService: NgbModal, private authService: AuthService) {

    this.coberturaServicios.push({ id_cobertura: 1, nombre: 'Cobertura 1' })
    this.coberturaServicios.push({ id_cobertura: 2, nombre: 'Cobertura 2' })
    this.coberturaServicios.push({ id_cobertura: 3, nombre: 'Cobertura 3' })
    this.coberturaServicios.push({ id_cobertura: 4, nombre: 'Cobertura 4' })

    this.form = this.fb.group({
      persona: ['2', Validators.required]
    })

    this.contacto = fb.group({
      nombre_encargado: ['', Validators.required],
      puesto_encargado: ['', Validators.required],
      email: ['', Validators.required],
      telefono_fijo: ['', Validators.required],
      telefono_movil: ['', Validators.required]
    })

    this.datosServicio = fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      cobertura: ['', Validators.required]
    })

    authService.getCurrentUser().subscribe({
      next: data => {
        this.usuario = data!;
        console.log(this.usuario);
      },
      error: error => {
        console.error('ERROR AL JALAR USER');

      }
    })
  }

  stepClick(event: any) {
    console.log(event);
    this.stepActivo = event.activeStep;
  }

  addServicio() {
    let servicio: Servicio = {
      nombre: this.datosServicio.value.nombre,
      descripcion: this.datosServicio.value.descripcion,
      id_cobertura: this.datosServicio.value.cobertura
    }

    this.servicios.push(servicio)
    this.datosServicio.reset()
  }

  getNombreCobertura(id: number): string {
    return this.coberturaServicios.find(cob => cob.id_cobertura == id)!.nombre
  }

  /*onFileChange(event: any) {
    this.fileForm = event.target.files[0];//recibe el archivo cargado

    if (this.fileForm) {//si se cargó un archivo

      this.fileName = this.fileForm.name;
      const reader = new FileReader();
      reader.onload = () => {
        this.blobForm = new Blob([reader.result as ArrayBuffer], { type: this.fileForm!.type });
      }
      reader.readAsArrayBuffer(this.fileForm);


    } else {
      this.blobForm = undefined;
    }
  }

  upload(event: any, tipo: number) {
    console.log(event);

    let indice = this.documentos.findIndex(d => d.tipo == tipo)//eliminando archivo ya cargado
    if (indice != -1) {
      this.documentos.splice(indice, 1);
    }

    let doc = { tipo: tipo, archivo: event.addedFiles[0] }//cargando nuevo
    this.documentos.push(doc);
    this.files.push(...event.addedFiles);
  }

  onRemove(event: any) {
    this.documentos.splice(this.files.indexOf(event), 1);
  }

  getTiposDoc(tipo: number): { tipo: number, archivo: File }[] {
    return this.documentos.filter(d => d.tipo == tipo)
  }

  submitSolicitud() {
    /*

    if (!this.form.valid || (this.form.value.persona == '2' && this.documentos.length != 6) || (this.form.value.persona == '1' && this.documentos.length != 12) || this.formSubmitted) return;
    if (!this.usuario) return;

    this.formSubmitted = true;


    let solicitud: SolicitudArrendamientoForm = {
      id_usuario: this.usuario?.id,
      tipo_tramite: parseInt(this.form.value.persona),
      fecha_solicitud: new Date().toISOString(),
      estado: 1,
      estado_anterior: 0,
      historial_estados: [{
        fecha: new Date().toISOString(),
        id_usuario: this.usuario?.id!,
        estado: 1
      }],
      notas: []
    }

    this.requestService.postSolicitudArrendamiento(solicitud).subscribe({
      next: response => {
        let id_solicitud: number = response.id

        let archivosReq: Observable<any>[] = [];
        this.documentos.forEach(documento => {
          let archivo = new FormData();
          archivo.append('tipo', documento.tipo.toString());
          archivo.append('nombre', documento.archivo!.name);
          archivo.append('content_type', documento.archivo!.type);
          archivo.append('id_foranea', id_solicitud.toString());
          archivo.append('archivo', documento.archivo!, documento.archivo!.name);

          archivosReq.push(this.requestService.postArchivo(archivo))
        })

        forkJoin(archivosReq).subscribe({
          next: response => {
            Toast.fire({
              text:'Se guardó la solicitud y los archivos exitosamente.'
            })
          },
          error: error => { }
        })
      },
      error: error => { }
    })*/

    /*let solicitud: SolicitudForm = {
      tipo_persona: this.form.value.persona,
      tipo_solicitud: this.form.value.tramite,
      id_usuario: 1,
      nombre_encargado: this.contacto.value.nombre_encargado,
      puesto_encargado: this.contacto.value.puesto_encargado,
      email: this.contacto.value.email,
      telefono_fijo: this.contacto.value.telefono_fijo,
      telefono_movil: this.contacto.value.telefono_movil,
      fecha: new Date().toISOString()
    }*/

    /*this.requestService.postSolicitud(solicitud).subscribe({
      next: response => {
        let id_solicitud: number = response.id_solicitud;

        let serviciosReq: Observable<any>[] = [];
        let documentosReq: Observable<any>[] = [];

        this.servicios.forEach(servicio => {
          servicio.id_solicitud = id_solicitud;
          serviciosReq.push(this.requestService.postServicio(servicio));
        })

        let diagrama = new FormData();
        diagrama.append('id_solicitud', id_solicitud.toString());
        diagrama.append('id_tipo', '1');
        diagrama.append('ruta', this.diagramaRed!, this.diagramaRed!.name);
        diagrama.append('content_type', this.diagramaRed!.type);

        documentosReq.push(this.requestService.postDocumento(diagrama));

        this.documentos.forEach(documento => {
          let doc = new FormData();
          doc.append('id_solicitud', id_solicitud.toString());
          doc.append('id_tipo', documento.tipo.toString());
          doc.append('ruta', documento.archivo!, documento.archivo!.name);
          doc.append('content_type', documento.archivo!.type);

          documentosReq.push(this.requestService.postDocumento(doc));
        })

        forkJoin(serviciosReq).subscribe({
          next: (responses: any[]) => {
            console.log(responses);
            
            forkJoin(documentosReq).subscribe({
              next: (responses: any[]) => {
                console.log(responses);

                console.log('todo guardado!');
                
              },
              error: error => {
                console.log('ERROR DOC');
                
              }
              
            })
          },
          error: error => {
            console.log("ERROR SERVICIO");
          }
        })
      },
      error: error => {
        console.log("ERROR");
      }
    })
  }
  }

  /*submit() {
    this.formSubmitted = true;
    setTimeout(() => {
      createSpinner({ target: document.getElementById('spinner-submit')!, width: "60px" });
      showSpinner((document as any).getElementById('spinner-submit'));
    }, 50);

    let archivo = new FormData();
    archivo.append('tipo', '0')//tipo usado para archivos de convenio
    archivo.append('nombre', this.fileName!);
    archivo.append('content_type', this.fileForm!.type);
    archivo.append('archivo', this.fileForm!, this.fileName!);

    this.request.getNextIdConvenio().subscribe({
      next: next_id => {
        let id: number = next_id.next_id
        console.log(id);
        archivo.append('id_foranea', id.toString())

        //capturando info form
        let convenio: ConvenioForm = {
          no_convenio: this.form.value.no_convenio,
          partes: this.form.value.partes,
          objeto: this.form.value.objeto,
          plazo: this.form.value.plazo,
          comentarios: this.form.value.comentarios,
          fecha_suscripcion: this.form.value.fecha_suscripcion.toISOString(),
          fecha_vencimiento: this.form.value.fecha_vencimiento.toISOString()
        }

        let estado: EstadoForm = {
          tipo: 1,
          id_convenio: id
        }

        this.request.postConvenio(convenio).subscribe({
          next: response => {
            this.request.postArchivo(archivo).subscribe({
              next: response => {

                this.request.postEstado(estado).subscribe({
                  next: response => {
                    const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });
                    modalRef.componentInstance.titulo = "Registro exitoso";
                    modalRef.componentInstance.cuerpo = "Se registró el convenio exitosamente.";
                    modalRef.componentInstance.isPositive = true;
                    modalRef.componentInstance.mostrarBotones = false;
                    modalRef.result.then(() => { }, error => {
                      this.form.reset()
                      this.convenioAnadido = true;
                      setTimeout(() => {
                        hideSpinner((document as any).getElementById('spinner-submit'));
                      }, 200)
                      this.formSubmitted = false;
                    });
                  },
                  error: error => {
                    //modal
                    const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });
                    modalRef.componentInstance.titulo = "Error";
                    modalRef.componentInstance.cuerpo = "Ocurrió un error durante el registro.";
                    modalRef.componentInstance.isPositive = false;
                    modalRef.componentInstance.mostrarBotones = false;
                    modalRef.result.then(() => {}, error => {
                      this.form.reset()
                      setTimeout(() => {
                        hideSpinner((document as any).getElementById('spinner-submit'));
                      }, 200)
                      this.formSubmitted = false;
                    });
                  }
                })
              },
              error: error => {
                //modal error archivo
                const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });
                modalRef.componentInstance.titulo = "Error";
                modalRef.componentInstance.cuerpo = "Ocurrió un error durante el registro.";
                modalRef.componentInstance.isPositive = false;
                modalRef.componentInstance.mostrarBotones = false;
                modalRef.result.then(() => { }, error => {
                  this.form.reset()
                  setTimeout(() => {
                    hideSpinner((document as any).getElementById('spinner-submit'));
                  }, 200)
                  this.formSubmitted = false;
                });
              }
            })
          },
          error: error => {
            //modal error convenio
            const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });
            modalRef.componentInstance.titulo = "Error";
            modalRef.componentInstance.cuerpo = "Ocurrió un error durante el registro.";
            modalRef.componentInstance.isPositive = false;
            modalRef.componentInstance.mostrarBotones = false;
            modalRef.result.then(() => { }, error => {
              this.form.reset();
              setTimeout(() => {
                hideSpinner((document as any).getElementById('spinner-submit'));
              }, 200)
              this.formSubmitted = false;
            });
          }
        })
      },
      error: error => {
        //modal error comunicacion
        const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });
        modalRef.componentInstance.titulo = "Error";
        modalRef.componentInstance.cuerpo = "No se pudo establecer conexión con el servidor.";
        modalRef.componentInstance.isPositive = false;
        modalRef.componentInstance.mostrarBotones = false;
        modalRef.result.then(() => {}, error => {
          this.form.reset()
          setTimeout(() => {
            hideSpinner((document as any).getElementById('spinner-submit'));
          }, 200)
          this.formSubmitted = false;
        });
      }
    })
  }*/
}
