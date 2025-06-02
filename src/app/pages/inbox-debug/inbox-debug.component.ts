import { Component, HostListener, ViewChild, Pipe, PipeTransform } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations'
import { FormBuilder, FormGroup, FormArray, Validators, ValidationErrors, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { User } from '../../models/db-models/usuario.model';
import { AuthService } from 'src/app/services/auth.service';
import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmar, ModalEliminar, ModalSimple, Toast } from '../../models/swal.config';
import { FechaService } from 'src/app/services/fecha.service';
import { NgbAccordionDirective, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { AuthGroup, Folio, FolioForm, TipoStatus, UserDepartamento } from 'src/app/models/db-models/DB-models.model';
import { ModalAsignarUsuarioComponent } from '../inbox/modal-asignar-usuario/modal-asignar-usuario.component';

@Component({
  selector: 'app-inbox-debug',
  templateUrl: './inbox-debug.component.html',
  styleUrl: './inbox-debug.component.css'
})
export class InboxDebugComponent {
  usuario?: any;
  form: FormGroup;

  formSeguimiento: FormGroup;
  formObservacion: FormGroup;

  formAuth: FormGroup;
  tiposStatus: TipoStatus[] = [];
  departamentos: UserDepartamento[] = [];
  authGroups: AuthGroup[] = [];

  formSubmitted: boolean = false;

  innerWidth: number = window.innerWidth;//para control de tamaño de pantalla
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.innerWidth = event.target.innerWidth;
  }

  @ViewChild('postAccordion') postAccordion!: NgbAccordionDirective;

  solicitudEnfocada?: Folio;
  historialColapsado: boolean = true;
  pedidoGuardado?: any;

  usuarios: any[] = [];

  cargandoSolicitudes: boolean = false;
  solicitudesPendientes: Folio[] = [];
  cargandoPanel: boolean = false;

  solicitudesBandeja: Folio[] = [];//lista mostrada en interfaz
  vistaPendientes = true;
  vistaConfirmados = false;
  vistaCancelados = false;

  vistaLista: string = '';
  vistaPanel: string = '';
  panelColapsado: boolean = true;
  datosSolicitud = true;


  constructor(private router: Router, private fb: FormBuilder, public authService: AuthService, private requestService: RequestService, public fechaService: FechaService, private modalService: NgbModal) {

    this.form = this.fb.group({
      descripcion: ['', [Validators.nullValidator, Validators.maxLength(100)]],
      formArray: this.fb.array([], { validators: [this.unEliminadoFalso] })
    });

    this.formAuth = fb.group({
      departamento: ['', Validators.required],
      rol: ['', Validators.required]
    })

    this.formSeguimiento = fb.group({
      asunto: ['', Validators.required],
      contenido: ['', Validators.required],
      id_usuario: ['', Validators.required],
      folio_id: ['', Validators.required]
    })

    this.formObservacion = fb.group({
      contenido: ['', Validators.required],
      id_usuario: ['', Validators.required],
      folio_id: ['', Validators.required]
    })

    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.usuario = data;
      },
      error: (error) => console.error(error)
    })
  }

  ngOnInit(): void {

    /*this.requestService.getTiposStatus().subscribe({
        next: data => {
          this.tiposStatus = data;
        }
    })*/

    this.requestService.getAuthGroup().subscribe({
      next: data => {
        this.authGroups = data;
        console.log(this.authGroups);
      }
    })

    this.requestService.getUserDepartamento().subscribe({
      next: data => {
        this.departamentos = data;
      }
    })
  }

  submitAuth() {
    this.cargarSolicitudes();
  }

  cargarSolicitudes() {
    this.cargandoSolicitudes = true;
    this.requestService.getFoliosFiltro(this.formAuth.value.departamento, this.formAuth.value.rol).subscribe({
      next: response => {
        this.cargandoSolicitudes = false;
        this.solicitudesPendientes = response;
        this.setVista('pendientes');

      },
      error: error => {
        this.cargandoSolicitudes = false;
      }
    })
  }

  getTipoPersona(id: number) {
    if (id = 1) return 'Persona Individual'
    return 'Persona Jurídica'
  }

  getNombreRol(id: number): string {
    return this.authGroups.find(rol => rol.id == id)?.name || '';
  }

  getUserDepartamento(id: number): string {
    return this.departamentos.find(dep => dep.direccion_id == id)?.descripcion || '';
  }

  resetPanel() {
    this.panelColapsado = true;
    setTimeout(() => {
      this.solicitudEnfocada = undefined;
      this.vistaLista = '';
      this.datosSolicitud = true;
    }, 300);
  }

  setFormSeguimiento() {
    this.vistaPanel = 'form-seg';
    this.formSeguimiento.patchValue({
      folio_id: this.solicitudEnfocada?.id,
      id_usuario: this.usuario.id
    })
  }

  setFormObservacion() {
    this.vistaPanel = 'form-obs';
    this.formObservacion.patchValue({
      folio_id: this.solicitudEnfocada?.id,
      id_usuario: this.usuario.id
    })
  }

  submitSeguimiento() {
    this.requestService.postSeguimiento(this.formSeguimiento.value).subscribe({
      next: response => {
        ModalSimple.fire({
          icon: 'success',
          text: 'Se guardó el seguimiento exitosamente.'
        }).then(result => {
          this.solicitudEnfocada?.seguimientos?.push(response)
          this.vistaPanel = ''
          this.formSeguimiento.reset()
        })
      }
    })
  }

  submitObservacion() {

    this.requestService.postObservacion(this.formObservacion.value).subscribe({
      next: response => {
        ModalSimple.fire({
          icon: 'success',
          text: 'Se guardó el seguimiento exitosamente.'
        }).then(result => {
          this.solicitudEnfocada?.observaciones?.push(response)
          this.vistaPanel = ''
          this.formObservacion.reset()
        })
      }
    })
  }

  ngOnDestroy() {//desuscribir
    /*
    this.requestService.destroy();*/
  }

  getUnidadMedida(id: number | undefined): string {
    /*
    if (!id) {
      return ''
    }
    return this.unidadesMedida.find(unidad => unidad.id == id)!.descripcion*/
    return ''
  }

  getNombreUsuario(id: number): string {/*
    let usuario = this.usuarios.find(u => u.id == id);
    if (usuario) return usuario?.first_name + ' ' + usuario?.last_name
    return 'Desconocido'*/
    return ''
  }

  setVista(vista: string) {

    switch (vista) {
      case 'pendientes':
        this.solicitudesBandeja = this.solicitudesPendientes;
        break;

      case 'confirmados':
        //this.pedidosBandeja = this.pedidosConfirmados;
        break;

      case 'cancelados':
        //this.pedidosBandeja = this.pedidosCancelados;
        break;

      default:
        break;
    }
    this.vistaPendientes = vista == 'pendientes';
    this.vistaConfirmados = vista == 'confirmados';
    this.vistaCancelados = vista == 'cancelados';
  }

  clickBandeja(solicitud: Folio) {
    console.log(solicitud);

    if (this.solicitudEnfocada) {//si el panel está vacío
      this.panelColapsado = true;

      setTimeout(() => {
        this.solicitudEnfocada = undefined;
        if (!solicitud.status_siguiente) {//si es necesario cargar los detalles de la solicitud
          this.cargandoPanel = true;
          this.requestService.getFolioDetalle(solicitud.id).subscribe({
            next: response => {
              this.cargandoPanel = false;
              solicitud = response;
              this.solicitudEnfocada = solicitud;
              console.log(solicitud);

              setTimeout(() => {
                this.panelColapsado = false;
              }, 10);

            },
            error: error => {
              this.cargandoPanel = false;
              Toast.fire({
                text: 'Ocurrió un error al cargar la solicitud.',
                icon: 'error'
              })
            }
          })
        } else {
          this.panelColapsado = false;
          this.solicitudEnfocada = solicitud
        }
      }, 350);


    } else {
      if (!solicitud.status_siguiente) {//si es necesario cargar los detalles de la solicitud
        this.cargandoPanel = true;
        this.solicitudEnfocada = solicitud;
        this.requestService.getFolioDetalle(solicitud.id).subscribe({
          next: response => {
            this.cargandoPanel = false;
            solicitud = response;
            this.solicitudEnfocada = solicitud;
            console.log(solicitud);

            setTimeout(() => {
              this.panelColapsado = false;
            }, 10);

          },
          error: error => {
            this.cargandoPanel = false;
            this.solicitudEnfocada = undefined;
            Toast.fire({
              text: 'Ocurrió un error al cargar la solicitud.',
              icon: 'error'
            })
          }
        })
      } else {//si no hay que cargar los detalles otra vez
        this.solicitudEnfocada = solicitud
        setTimeout(() => {
          this.panelColapsado = false;
        }, 10);
      }
    }

  }

  setPasoSiguiente() {

    if (this.solicitudEnfocada?.status_alternativo?.visible_departamento) {//si hay dos transiciones
      ModalConfirmar.fire({
        showDenyButton: true,
        showCancelButton: false,
        text: this.solicitudEnfocada.status_detalle!.descripcion_decision,
        denyButtonText: this.solicitudEnfocada.status_alternativo.visible_rol == 10 && this.solicitudEnfocada.status_alternativo.visible_departamento == 1 ?
          'No (Se enviará al solicitante)' :
          'No (Se enviará a ' + this.getNombreRol(this.solicitudEnfocada.status_alternativo.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada.status_alternativo.visible_departamento) + ')',

        confirmButtonText: this.solicitudEnfocada.status_siguiente!.visible_rol == 10 && this.solicitudEnfocada.status_siguiente!.visible_departamento == 1 ?
          'Sí (Se enviará al solicitante)' :
          'Sí (Se enviará a ' + this.getNombreRol(this.solicitudEnfocada.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada.status_siguiente!.visible_departamento) + ')'
      }).then(result => {
        if (result.isConfirmed) {
          if (!this.solicitudEnfocada!.status_siguiente!.es_status_abierto && this.solicitudEnfocada!.status_siguiente!.usuarios && this.solicitudEnfocada!.status_siguiente!.usuarios.length > 0) {
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_siguiente!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_siguiente!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_siguiente!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.solicitudEnfocada?.historial_status.push({
                fecha: new Date().toISOString(),
                id_usuario: this.usuario?.id,
                status: this.solicitudEnfocada.status_detalle!.status_siguiente
              })
              let infoEditada: FolioForm = {
                status: this.solicitudEnfocada!.status_detalle!.status_siguiente,
                status_anterior: this.solicitudEnfocada?.status!,
                historial_status: this.solicitudEnfocada?.historial_status
              }
              this.formSubmitted = true;
              this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
                next: response => {
                  this.formSubmitted = false;
                  Toast.fire({
                    text: 'Se guardaron los cambios exitosamente.'
                  })
                  this.cargarSolicitudes();
                  this.solicitudEnfocada = undefined;
                },
                error: error => {
                  this.formSubmitted = false;
                  Toast.fire({
                    text: 'Ocurrió un error al guardar los cambios.',
                    icon: 'error'
                  })
                  this.cargarSolicitudes();
                  this.solicitudEnfocada = undefined;
                }
              })
            }, dismiss => {})
          } else {//si no es necesario asignar
            this.solicitudEnfocada?.historial_status.push({
              fecha: new Date().toISOString(),
              id_usuario: this.usuario?.id,
              status: this.solicitudEnfocada.status_detalle!.status_siguiente
            })
            let infoEditada: FolioForm = {
              status: this.solicitudEnfocada!.status_detalle!.status_siguiente,
              status_anterior: this.solicitudEnfocada?.status!,
              historial_status: this.solicitudEnfocada?.historial_status
            }
            this.formSubmitted = true;
            this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
              next: response => {
                this.formSubmitted = false;
                Toast.fire({
                  text: 'Se guardaron los cambios exitosamente.'
                })
                this.cargarSolicitudes();
                this.solicitudEnfocada = undefined;
              },
              error: error => {
                this.formSubmitted = false;
                Toast.fire({
                  text: 'Ocurrió un error al guardar los cambios.',
                  icon: 'error'
                })
                this.cargarSolicitudes();
                this.solicitudEnfocada = undefined;
              }
            })
          }
        } else if (result.isDenied) {
          if (!this.solicitudEnfocada!.status_alternativo!.es_status_abierto && this.solicitudEnfocada!.status_alternativo!.usuarios && this.solicitudEnfocada!.status_alternativo!.usuarios.length > 0) {
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_alternativo!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_alternativo!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_alternativo!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.solicitudEnfocada?.historial_status.push({
                fecha: new Date().toISOString(),
                id_usuario: this.usuario?.id,
                status: this.solicitudEnfocada.status_detalle!.status_alternativo!
              })
              let infoEditada: FolioForm = {
                status: this.solicitudEnfocada!.status_detalle!.status_alternativo!,
                status_anterior: this.solicitudEnfocada?.status!,
                historial_status: this.solicitudEnfocada?.historial_status
              }
              this.formSubmitted = true;
              this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
                next: response => {
                  this.formSubmitted = false;
                  Toast.fire({
                    text: 'Se guardaron los cambios exitosamente.'
                  })
                  this.cargarSolicitudes();
                  this.solicitudEnfocada = undefined;
                },
                error: error => {
                  this.formSubmitted = false;
                  Toast.fire({
                    text: 'Ocurrió un error al guardar los cambios.',
                    icon: 'error'
                  })
                  this.cargarSolicitudes();
                  this.solicitudEnfocada = undefined;
                }
              })
            }, dismiss => {})
          } else {//si no es necesario asignar
            this.solicitudEnfocada?.historial_status.push({
              fecha: new Date().toISOString(),
              id_usuario: this.usuario?.id,
              status: this.solicitudEnfocada.status_detalle!.status_alternativo!
            })
            let infoEditada: FolioForm = {
              status: this.solicitudEnfocada!.status_detalle!.status_alternativo!,
              status_anterior: this.solicitudEnfocada?.status!,
              historial_status: this.solicitudEnfocada?.historial_status
            }
            this.formSubmitted = true;
            this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
              next: response => {
                this.formSubmitted = false;
                Toast.fire({
                  text: 'Se guardaron los cambios exitosamente.'
                })
                this.cargarSolicitudes();
                this.solicitudEnfocada = undefined;
              },
              error: error => {
                this.formSubmitted = false;
                Toast.fire({
                  text: 'Ocurrió un error al guardar los cambios.',
                  icon: 'error'
                })
                this.cargarSolicitudes();
                this.solicitudEnfocada = undefined;
              }
            })
          }
        }
      })

    } else {//opcion solo una transición
      ModalConfirmar.fire({
        text: '¿Enviar solicitud a paso siguiente?',
        confirmButtonText: this.solicitudEnfocada!.status_siguiente!.visible_rol == 10 && this.solicitudEnfocada!.status_siguiente!.visible_departamento == 1 ?
          'Sí (Se enviará al solicitante)' :
          'Sí (Se enviará a ' + this.getNombreRol(this.solicitudEnfocada!.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_siguiente!.visible_departamento) + ')'
      }).then(result => {
        if (result.isConfirmed) {
          if (!this.solicitudEnfocada!.status_siguiente!.es_status_abierto && this.solicitudEnfocada!.status_siguiente!.usuarios && this.solicitudEnfocada!.status_siguiente!.usuarios.length > 0) {
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_siguiente!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_siguiente!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_siguiente!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.solicitudEnfocada?.historial_status.push({
                fecha: new Date().toISOString(),
                id_usuario: this.usuario?.id,
                status: this.solicitudEnfocada.status_detalle!.status_siguiente
              })
              let infoEditada: FolioForm = {
                status: this.solicitudEnfocada!.status_detalle!.status_siguiente,
                status_anterior: this.solicitudEnfocada?.status!,
                historial_status: this.solicitudEnfocada?.historial_status
              }
              this.formSubmitted = true;
              this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
                next: response => {
                  this.formSubmitted = false;
                  Toast.fire({
                    text: 'Se guardaron los cambios exitosamente.'
                  })
                  this.cargarSolicitudes();
                  this.solicitudEnfocada = undefined;
                },
                error: error => {
                  this.formSubmitted = false;
                  Toast.fire({
                    text: 'Ocurrió un error al guardar los cambios.',
                    icon: 'error'
                  })
                  this.cargarSolicitudes();
                  this.solicitudEnfocada = undefined;
                }
              })
            }, dismiss => {

            })
          } else {//si no es necesario asignar
            this.solicitudEnfocada?.historial_status.push({
              fecha: new Date().toISOString(),
              id_usuario: this.usuario?.id,
              status: this.solicitudEnfocada.status_detalle!.status_siguiente
            })
            let infoEditada: FolioForm = {
              status: this.solicitudEnfocada!.status_detalle!.status_siguiente,
              status_anterior: this.solicitudEnfocada?.status!,
              historial_status: this.solicitudEnfocada?.historial_status
            }
            this.formSubmitted = true;
            this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
              next: response => {
                this.formSubmitted = false;
                Toast.fire({
                  text: 'Se guardaron los cambios exitosamente.'
                })
                this.cargarSolicitudes();
                this.solicitudEnfocada = undefined;
              },
              error: error => {
                this.formSubmitted = false;
                Toast.fire({
                  text: 'Ocurrió un error al guardar los cambios.',
                  icon: 'error'
                })
                this.cargarSolicitudes();
                this.solicitudEnfocada = undefined;
              }
            })
          }
        }
      })
    }


    /*ModalConfirmar.fire({
      text: '¿Enviar solicitud a paso siguiente?'
    }).then(result => {
      if (result.isConfirmed) {
        this.solicitudEnfocada?.historial_status.push({
          fecha: new Date().toISOString(),
          id_usuario: this.usuario?.id,
          status: this.solicitudEnfocada.status_detalle!.status_siguiente
        })
        let infoEditada: FolioForm = {
          status: this.solicitudEnfocada!.status_detalle!.status_siguiente,
          status_anterior: this.solicitudEnfocada?.status!,
          historial_status: this.solicitudEnfocada?.historial_status
        }
        this.formSubmitted = true;
        this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
          next: response => {
            this.formSubmitted = false;
            Toast.fire({
              text: 'Se guardaron los cambios exitosamente.'
            })
            this.cargarSolicitudes();
            this.solicitudEnfocada = undefined;
          },
          error: error => {
            this.formSubmitted = false;
            Toast.fire({
              text: 'Ocurrió un error al guardar los cambios.',
              icon: 'error'
            })
            this.cargarSolicitudes();
            this.solicitudEnfocada = undefined;
          }
        })
      }
    })*/
  }

  resetBandeja() {/*
    this.pedidoEnfocado = undefined;
    this.pedidoGuardado = undefined;
    this.setEstadoInterfaz(0);*/
  }

  scrollBandeja(event: any) {/*
    if (event.target.offsetHeight + event.target.scrollTop >= event.target.scrollHeight) {//si llega al fondo de scroll
      this.ultimaPagConfirmados = this.esUltimaPaginaConfirmados();
      if (this.vistaConfirmados && !this.ultimaPagConfirmados) {
        this.cargandoPaginaConfirmados = true;
        this.paginaConfirmados += 1;
        this.getPaginaConfirmados();
      }

      this.ultimaPagCancelados = this.esUltimaPaginaCancelados();
      if (this.vistaCancelados && !this.ultimaPagCancelados) {
        this.cargandoPaginaCancelados = true;
        this.paginaCancelados += 1;
        this.getPaginaCancelados();
      }
    }*/
  }

  esUltimaPaginaConfirmados(): boolean {
    return true
    //return Math.floor(this.countConfirmados / 10) + 1 <= this.paginaConfirmados;
  }

  esUltimaPaginaCancelados(): boolean {
    return true
    //return Math.floor(this.countCancelados / 10) + 1 <= this.paginaCancelados;
  }

  setLista(tipo: string) {
    if (tipo == this.vistaLista) {
      this.vistaLista = '';
    } else if (this.vistaLista == '') {
      this.vistaLista = tipo;
    } else {
      this.vistaLista = ''
      setTimeout(() => {
        this.vistaLista = tipo;
      }, 350);
    }
  }

  getPaginaConfirmados() {//cargar pagina actual
    /*
    this.requestService.getPedidosDetallePagina(this.paginaConfirmados, this.usuario?.direccion.direccion_id, 4, 5).subscribe({
      next: (data: { results: Pedido[], count: number }) => {
        let userIDs: number[] = [];
        let userRequests: Observable<any>[] = []

        let us = this.usuarios.map(u => u.id)
        data.results.forEach(pedido => {
          if (!userIDs.includes(pedido.id_usuario) && !us.includes(pedido.id_usuario)) {//chequeando el usuario que creo el pedido
            userRequests.push(this.requestService.getUser(pedido.id_usuario));
            userIDs.push(pedido.id_usuario);
          }
          if (pedido.historial_estados) {
            pedido.historial_estados.forEach(historial => {
              if (!userIDs.includes(historial.id_usuario_modificacion) && !us.includes(pedido.id_usuario)) {//chequeando los usuarios del historial
                userRequests.push(this.requestService.getUser(historial.id_usuario_modificacion));
                userIDs.push(historial.id_usuario_modificacion);
              }
            })
          }
        })

        if (userRequests.length > 0) {//si se agregan usuarios
          forkJoin(userRequests).subscribe({
            next: responses => {
              this.usuarios = this.usuarios.concat(responses);
              this.pedidosConfirmados = this.pedidosConfirmados.concat(data.results);
              this.cargandoPaginaConfirmados = false;
              if (this.vistaConfirmados) {//refrescar interfaz
                this.setVista('confirmados');
              }
              this.ultimaPagConfirmados = this.esUltimaPaginaConfirmados();
            },
            error: error => {//en caso de error
              this.cargandoPaginaConfirmados = false;
              this.paginaConfirmados -= 1;
            }
          })
        } else {//si no se agregan usuarios
          this.pedidosConfirmados = this.pedidosConfirmados.concat(data.results);
          this.cargandoPaginaConfirmados = false;
          if (this.vistaConfirmados) {//refrescar interfaz
            this.setVista('confirmados');
          }
          this.ultimaPagConfirmados = this.esUltimaPaginaConfirmados();
        }
      },
      error: error => {
        this.cargandoPaginaConfirmados = false;
        this.paginaConfirmados -= 1;
      }
    })*/
  }

  getPaginaCancelados() {
    /*
    this.requestService.getPedidosDetallePagina(this.paginaCancelados, this.usuario?.direccion.direccion_id, 6, 9).subscribe({
      next: (data: { results: Pedido[], count: number }) => {
        let userIDs: number[] = [];
        let userRequests: Observable<any>[] = []
        let us = this.usuarios.map(u => u.id)

        data.results.forEach(pedido => {
          if (!userIDs.includes(pedido.id_usuario) && !us.includes(pedido.id_usuario)) {//chequeando el usuario que creo el pedido
            userRequests.push(this.requestService.getUser(pedido.id_usuario));
            userIDs.push(pedido.id_usuario);
          }
          if (pedido.historial_estados) {
            pedido.historial_estados.forEach(historial => {
              if (!userIDs.includes(historial.id_usuario_modificacion) && !us.includes(pedido.id_usuario)) {//chequeando los usuarios del historial
                userRequests.push(this.requestService.getUser(historial.id_usuario_modificacion));
                userIDs.push(historial.id_usuario_modificacion);
              }
            })
          }
        })

        if (userRequests.length > 0) {//si se agregan usuarios
          forkJoin(userRequests).subscribe({
            next: responses => {
              this.usuarios = this.usuarios.concat(responses);
              this.pedidosCancelados = this.pedidosCancelados.concat(data.results);
              this.cargandoPaginaCancelados = false;
              if (this.vistaCancelados) {//refrescar interfaz
                this.setVista('cancelados');
              }
              this.ultimaPagCancelados = this.esUltimaPaginaCancelados();
            },
            error: error => {//en caso de error
              this.cargandoPaginaCancelados = false;
              this.paginaCancelados -= 1;
            }
          })
        } else {//si no se agregan usuarios
          this.pedidosCancelados = this.pedidosCancelados.concat(data.results);
          this.cargandoPaginaCancelados = false;
          this.cargandoPaginaCancelados = false;
          if (this.vistaCancelados) {//refrescar interfaz
            this.setVista('cancelados');
          }
          this.ultimaPagCancelados = this.esUltimaPaginaCancelados();
        }
      },
      error: error => {
        this.cargandoPaginaCancelados = false;
        this.paginaCancelados -= 1;
      }
    })*/
  }

  get formArray(): FormArray {//formarray dentro del form
    return this.form.get('formArray') as FormArray;
  }

  setEstadoInterfaz(estado: number, pedido?) {
    /*
    if (!pedido && this.estadoInterfazPedido == 3 && estado == 0 && this.pedidoGuardado && this.pedidoGuardado.id_estado != 0) {
      this.pedidoEnfocado = this.pedidoGuardado;
    }
    this.estadoInterfazPedido = estado;
    if (estado == 3) {
      this.pedidoEnfocado = undefined;
      this.agregarFormEgreso();
    } else {
      if (estado == 1) {
        this.pedidoEnfocado = undefined;
        this.pedidoGuardado = undefined;
      }

      this.pedidoGuardado = undefined;
      this.form.patchValue({
        descripcion: ''
      });
      while (this.formArray.value.length > 0) {
        this.quitarFormEgreso(0);
      }
    }*/
  }

  unEliminadoFalso(control: AbstractControl): ValidationErrors | null {

    const eliminados = control.value as { eliminado: boolean }[];
    const hasAtLeastOneFalse = eliminados.some(item => item.eliminado === false);
    return hasAtLeastOneFalse ? null : { noEliminado: true };

  }

  agregarFormEgreso(i?: number) {
    /*
    const formGroup = this.fb.group({
      //datos para control de form
      guardado: [false, Validators.nullValidator],//indica si el egreso ha sido guardado y no se debe colapsar
      insumoBusqueda: ['', Validators.nullValidator],//campo para busqueda
      diferenciaSaldo: [0, Validators.nullValidator],//diferencia entre saldo y solicitado (no en DB)
      saldo: [0, Validators.nullValidator],//saldo actual disponible del insumo

      //DATOS DB
      id_insumo: [0, Validators.required],//insumo enlazado al egreso
      id_usuario: [0, Validators.required],
      id_pedido: [0, Validators.nullValidator],
      id_unidad_medida: ['', Validators.required],
      cantidad_solicitado: [null, [Validators.required, Validators.min(1)]],
      cantidad_autorizado: [null, Validators.nullValidator],
      eliminado: [false, Validators.nullValidator],
      confirmado: [false, Validators.nullValidator]
    });

    formGroup.patchValue({
      id_usuario: this.usuario?.id!
    })

    formGroup.get("cantidad_solicitado")?.valueChanges.subscribe(selectedValue => {
      if (typeof formGroup.value.saldo == 'number') {
        formGroup.patchValue({
          diferenciaSaldo: formGroup.value.saldo - selectedValue!
        })
      }
    });

    this.formArray.push(formGroup);
    this.contador++;

    if (typeof i == 'number') {
      this.postAccordion.collapseAll();
    }
      */
  }

  quitarFormEgreso(index: number) {
    /*
    this.formArray.removeAt(index);
    this.egresosSolicitudForm.splice(index, 1);
    this.insumosBusquedaForm.splice(index, 1)
    this.insumosForm.splice(index, 1)
    */
  }

  buscarInsumo(index: number) {
    /*
    console.log(this.formArray.value[index].insumoBusqueda);
    let insumos = [...this.insumos]
    let terminos: string[] = this.formArray.value[index].insumoBusqueda.split(" ")
    terminos.forEach(termino => {
      insumos = insumos.filter(insumo => ((insumo.insumo.nombre + insumo.insumo.caracteristicas + insumo.insumo.nombre_presentacion + insumo.insumo.present_cantidad_umed).toLowerCase().includes(termino.toLowerCase()) || insumo.insumo.codigo_presentacion.toString() == termino)//coincidencias de texto
        && !this.formArray.value.find((v: any) => v.id_insumo == insumo.id_insumo))//eliminando insumos ya seleccionados
    })

    this.insumosBusquedaForm[index] = insumos;
    */
  }

  resetBusqueda(i: number) {/*
    this.insumosBusquedaForm[i] = undefined;*/
  }

  setInsumoForm(index: number, insumo: any) {
    /*
    this.formArray.controls[index].patchValue({
      id_insumo: insumo.id_insumo,
      id_unidad_medida: insumo.id_unidad_medida,
      cantidad_solicitado: 0,
      saldo: insumo.saldo | 0,
      diferenciaSaldo: insumo.saldo
    })
    this.insumosForm[index] = insumo;

    for (let i = 0; i < this.insumosBusquedaForm.length; i++) {//para cada lista de busqueda, remover el insumo que fue elegido
      if (i != index) {
        this.insumosBusquedaForm[i] = this.insumosBusquedaForm[i]!.filter(insumo => !this.formArray.value.find((v: any) => v.id_insumo == insumo.id_insumo));
      }
    }
      */
  }

  unsetInsumoForm(index: number) {
    /*
    this.formArray.controls[index].patchValue({
      id_insumo: 0,
      id_unidad_medida: 0,
      cantidad_solicitado: 0,
      saldo: 0,
      diferenciaSaldo: 0
    })
    this.insumosForm[index] = undefined
    this.insumosBusquedaForm[index] = undefined
    */
  }

  redirectClick(ruta: string) {
    this.router.navigate([ruta])
  }

  egresosValidos(): any {/*
    for (let i = 0; i < this.formArray.value.length; i++) {
      let egreso = this.formArray.value[i];
      console.log(egreso.diferenciaSaldo);

      if (egreso.diferenciaSaldo < 0) return this.insumos.find(ins => ins.id_insumo == egreso.id_insumo)!.insumo;
    }
    return undefined*/
  }

  modalAccion(id_estado: number, pedido) {/*
    if (this.usuario) {
      const modalRef = this.modalService.open(ModalAccionPedidoComponent, { centered: true });
      modalRef.componentInstance.tipoAccion = id_estado;
      modalRef.componentInstance.pedido = pedido;
      modalRef.componentInstance.usuario = this.usuario;
      modalRef.result.then(close => {
        if (id_estado != 10) this.cargarPedidos();

      }, dismiss => { })
    }*/
  }

  editarExistente(pedido) {
    /*

    //codigo para cargar pedido, y poner editor en modo edición
    this.pedidoGuardado = pedido;

    this.form.patchValue({
      descripcion: pedido.descripcion
    })
    pedido.egresos?.forEach((egreso, index) => {
      this.agregarFormEgreso()//agregar insumo al form

      let saldoInsumo = this.getSaldoInsumo(egreso.id_insumo);//obtener objeto insumo
      this.setInsumoForm(index, saldoInsumo)//setear insumo
      this.formArray.controls[index].patchValue({//escribir cantidad a form
        guardado: true,
        cantidad_solicitado: egreso.cantidad_solicitado,
        diferenciaSaldo: saldoInsumo!.saldo - egreso.cantidad_solicitado
      })
    })
    this.setEstadoInterfaz(3);
    this.quitarFormEgreso(pedido.egresos!.length);
    setTimeout(() => {
      this.postAccordion.collapseAll();
    }, 50);

    return
*/
  }

  editarDesc() {//editar asunto del pedido
    /*
    let descripcion = this.pedidoEnfocado?.descripcion;
    ModalConfirmar.fire({
      text: 'Escribe el nuevo asunto:',
      input: 'text',
      inputValue: this.pedidoEnfocado?.descripcion,
      preConfirm: (value) => {
        descripcion = value;
      }
    }).then(result => {
      if (result.isConfirmed) {
        let editado: PedidoForm = {
          descripcion: descripcion
        }

        if (descripcion != this.pedidoEnfocado?.descripcion) {
          this.requestService.putPedido(this.pedidoEnfocado!.id, editado).subscribe({
            next: response => {
              Toast.fire({
                text: 'Se guardó el nuevo asunto con éxito.'
              })
              this.pedidoEnfocado!.descripcion = response.descripcion
            }
          })
        }
      }
    })
      */
  }

  eliminarBorrador() {//para eliminar borradores
    /*
    if (this.pedidoGuardado?.id_estado == 0) {//confirmando que es un borrador
      ModalEliminar.fire({
        text: '¿Estás seguro de que deseas eliminar este borrador?'
      }).then(result => {
        if (result.isConfirmed) {
          this.requestService.putPedido(this.pedidoGuardado!.id, { eliminado: true }).subscribe({
            next: response => {
              Toast.fire({
                text: 'Se eliminó el borrador con éxito.'
              })
              this.setEstadoInterfaz(0)
              this.cargarPedidos()
            }
          })
        }
      })
    }
      */
  }

  submitNuevoPedido(borrador: boolean = false) {
    /*

    if (this.formArray.length == 0 || !this.formArray.valid || !this.form.valid) {
      return;
    }

    let egresoNoValido = this.egresosValidos();
    if (egresoNoValido) {
      Toast.fire({ text: 'No hay existencias suficientes en el almacen para el insumo: ' + egresoNoValido.nombre, icon: 'warning' })
      return;
    }


    let estado: HistorialPedido = {
      id_usuario_modificacion: this.usuario!.id!,
      fecha_modificacion: new Date().toISOString(),
      estado: 1
    }

    let texto = "¿Deseas enviar el pedido al director para su aprobación?"
    if (borrador) {
      texto = "¿Guardar este pedido como borrador?"
      estado.estado = 0;//si el estado es borrador
    } else if (this.authService.esDirector()) {//TODO si se envia directamente, enviar email a usuarios almacen
      texto = "¿Estás seguro de que quieres enviar este pedido a almacén para su autorización?"
      estado.estado = 2;//si es director, enviar directamente
    }

    ModalConfirmar.fire({ text: texto }).then(result => {//modal para confirmar accion
      if (result.isConfirmed) {
        this.formSubmitted = true;
        let pedido: PedidoForm;
        let requestPedido: Observable<any>;

        if (this.pedidoGuardado) {//si el pedido ya ha sido guardado, solo editar
          pedido = {
            id_estado: estado.estado,
            descripcion: this.form.value.descripcion,
            fecha_modificacion: new Date().toISOString(),
          }
          if (this.pedidoGuardado.id_estado == 1 && pedido.id_estado == 2) {
            estado.descripcion = 'El pedido fue editado y aprobado.';
          }
          pedido.historial_estados = [...this.pedidoGuardado.historial_estados]
          pedido.historial_estados.push(estado)
          requestPedido = this.requestService.putPedido(this.pedidoGuardado.id, pedido)
        } else {//si es un pedido nuevo, guardar nuevo en base de datos
          pedido = {
            id_direccion: this.usuario?.direccion.direccion_id,
            id_usuario: this.usuario?.id,
            id_estado: estado.estado,
            historial_estados: [estado],
            fecha_creado: new Date().toISOString(),
            fecha_modificacion: new Date().toISOString(),
            descripcion: this.form.value.descripcion
          }

          requestPedido = this.requestService.postPedido(pedido)
        }

        requestPedido.subscribe({
          next: response => {
            let idPedido = response.id;

            let requestEgresos: Observable<any>[] = [];
            for (let i = 0; i < this.formArray.value.length; i++) {

              if (this.pedidoGuardado && this.formArray.value[i].guardado) {//si el egreso ya ha sido guardado, editar
                console.log('aaa');

                let egreso: EgresoForm = {//asignando datos insertables
                  id_insumo: this.formArray.value[i].id_insumo,
                  cantidad_solicitado: this.formArray.value[i].cantidad_solicitado,
                  eliminado: this.formArray.value[i].eliminado,
                  id_unidad_medida: this.formArray.value[i].id_unidad_medida
                }
                requestEgresos.push(this.requestService.putEgreso(this.pedidoGuardado!.egresos![i].id, egreso))

              } else {//si el egreso no se ha guardado, crear nuevo
                this.formArray.controls[i].patchValue({
                  id_pedido: idPedido
                })
                requestEgresos.push(this.requestService.postEgreso(this.formArray.value[i]))
              }
            }

            forkJoin(requestEgresos).subscribe({
              next: responses => {
                Toast.fire({ text: 'Se guardó el pedido exitosamente.' })
                if (estado.estado == 2) {

                  this.requestService.getEnviarEmailAlmacen(
                    'Almacén - Nuevo pedido',
                    `Hay un nuevo pedido creado por ${this.usuario?.first_name} ${this.usuario?.last_name} de ${this.usuario?.direccion.descripcion}. Ingresa al sistema de almacén para gestionarlo.`,
                  ).subscribe({
                    next: response => {
                      Toast.fire({ text: 'Se envió una notificación exitosamente.' })
                      this.pedidoGuardado == undefined;
                      this.formSubmitted = false;
                      this.setEstadoInterfaz(0);
                      this.cargarPedidos();
                    },
                    error: response => {
                      this.pedidoGuardado == undefined;
                      this.formSubmitted = false;
                      this.setEstadoInterfaz(0);
                      this.cargarPedidos();
                    }
                  })

                } else if (estado.estado == 1) {
                  
                  this.requestService.getEnviarEmailDirectorAsistente(
                    'Almacén - Nuevo pedido',
                    `Hay un nuevo pedido creado por ${this.usuario?.first_name} ${this.usuario?.last_name} de ${this.usuario?.direccion.descripcion}. Ingresa al sistema de almacén para gestionarlo.`,
                    this.usuario?.direccion.direccion_id!,
                    this.usuario?.id!
                  ).subscribe({
                    next: response => {
                      Toast.fire({ text: 'Se envió una notificación exitosamente.' })
                      this.pedidoGuardado == undefined;
                      this.formSubmitted = false;
                      this.setEstadoInterfaz(0);
                      this.cargarPedidos();
                    },
                    error: response => {
                      this.pedidoGuardado == undefined;
                      this.formSubmitted = false;
                      this.setEstadoInterfaz(0);
                      this.cargarPedidos();
                    }
                  })

                } else {
                  Toast.fire({ text: 'Se guardó el pedido exitosamente.' })
                  this.pedidoGuardado == undefined;
                  this.formSubmitted = false;
                  this.setEstadoInterfaz(0);
                  this.cargarPedidos();
                }
              },
              error: error => {
                this.formSubmitted = false;
                this.setEstadoInterfaz(0);

              }
            })
          },
          error: error => {
            this.formSubmitted = false;
            this.setEstadoInterfaz(0);
          }
        })
      }
    })

    */
  }
}
