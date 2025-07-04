import { ChangeDetectorRef, Component, HostListener, Pipe, PipeTransform, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbAccordionDirective, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Observable, catchError, forkJoin, of, tap } from 'rxjs';
import { AuthGroup, CuentaBancariaForm, DocumentType, FileStorage, Folio, FolioForm, HistorialDeudaForm, PagoForm, TipoDetallePago, TipoStatus, UserDepartamento } from 'src/app/models/db-models/DB-models.model';
import { Department, Municipality } from 'src/app/models/departments';
import { AuthService } from 'src/app/services/auth.service';
import { FechaService } from 'src/app/services/fecha.service';
import { FileUploadService } from 'src/app/services/file-upload.service';
import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmar, ModalEliminar, ModalSimple, Toast } from '../../models/swal.config';
import { ModalAsignarSedeComponent } from './modal-asignar-sede/modal-asignar-sede.component';
import { ModalAsignarUsuarioComponent } from './modal-asignar-usuario/modal-asignar-usuario.component';
import Swal from 'sweetalert2';
import {generarDocumentoSolicitud} from "../../utils/generarDocumentoSolicitud";
@Pipe({ name: 'reverse', standalone: true })

class ReversePipe implements PipeTransform {
  transform(value: any) {
    return value.slice().reverse();
  }
}

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.component.html',
  styleUrl: './inbox.component.css',
  encapsulation: ViewEncapsulation.None
})
export class InboxComponent {
  searchQuery: string = ''; // To hold the search input
  selectedFolioType: string = 'All'; // To hold the selected folio type

  usuario?: any;

  formSeguimiento: FormGroup;
  formObservacion: FormGroup;
  formPago: FormGroup;
  fileSeguimientoForm?: File;
  blobSeguimientoForm?: Blob;
  fileSeguimientoName: string | null = null;
  folioTipoTramite?: any;
  details?: any;

  filePagoForm?: File;
  blobPagoForm?: Blob;
  filePagoName: string | null = null;

  formAuth: FormGroup | undefined;
  tiposStatus: TipoStatus[] = [];
  tiposPago: TipoDetallePago[] = [];
  tiposPagoCredito: TipoDetallePago[] = [];
  departamentos: UserDepartamento[] = [];
  tiposDocumento: DocumentType[] = [];
  authGroups: AuthGroup[] = [];

  departments: Department[] = [];
  municipalities: Municipality[] = [];

  usuarios: any[] = [];
  solicitantsBucket: any[] = [];
  mainApplicant: any | null = null; // Single applicant object
  otherApplicants: any[] = []; // Array of other applicants

  formSubmitted: boolean = false;
  ganttData: any;
  taskFields: any;
  timelineSettings: any;

  innerWidth: number = window.innerWidth;//para control de tamaño de pantalla
  loading: boolean = false;
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.innerWidth = event.target.innerWidth;
  }

  @ViewChild('postAccordion') postAccordion!: NgbAccordionDirective;

  solicitudEnfocada?: Folio;
  direccionInmueble: any; //this calls the application address
  historialColapsado: boolean = true;
  pedidoGuardado?: any;
  statusAnterior?: string;

  cargandoSolicitudes: boolean = false;
  solicitudesPendientes: Folio[] = [];
  cargandoPanel: boolean = false;
  //For dynamic filtering
  solicitudes: any[] = [];
  filteredSolicitudes: any[] = []; // For dynamic filtering
  folioTypes = [
    { value: 'All', label: 'Todas' },
    { value: 'A', label: 'Solicitud de arrendamiento' },
    { value: 'C', label: 'Cesión' },
    { value: 'P', label: 'Prórroga' },
    { value: 'S', label: 'Sucesión' }
  ];
  //For dynamic filtering ends

  solicitudesBandeja: Folio[] = [];//lista mostrada en interfaz
  vistaPendientes = true;
  vistaEnProceso = false;
  vistaConfirmados = false;
  vistaCancelados = false;

  vistaLista: string = '';
  vistaPanel: string = 'info';
  panelColapsado: boolean = true;
  datosSolicitud = true;

  // Paginación
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 1;

  loadingMore = false;
  allItemsLoaded = false;

  Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });

  documentosGuardados: FileStorage[] = [];

  constructor(private changeDetector: ChangeDetectorRef, private router: Router, private fb: FormBuilder, public authService: AuthService, private requestService: RequestService, public fechaService: FechaService, private modalService: NgbModal, private fileUploadService: FileUploadService) {

    /*this.formAuth = fb.group({
      departamento: ['', Validators.required],
      rol: ['', Validators.required]
    })*/

    this.formSeguimiento = fb.group({
      asunto: ['', Validators.required],
      contenido: ['', Validators.nullValidator],
      id_usuario: ['', Validators.required],
      folio_id: ['', Validators.required],
      nombre_archivo: [null, Validators.nullValidator],
      archivo: [null, Validators.nullValidator]
    })

    this.formObservacion = fb.group({
      contenido: ['', Validators.required],
      id_usuario: ['', Validators.required],
      folio_id: ['', Validators.required]
    })

    this.formPago = fb.group({
      id_tipo_pago: ['', Validators.required],
      monto: ['', Validators.required],
      descripcion: ['', Validators.nullValidator],
      nombre_archivo: [null, Validators.nullValidator],
      archivo: [null, Validators.nullValidator]
    })

    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.usuario = data;
      },
      error: (error) => console.error(error)
    })
  }

  ngOnInit(): void {

    this.guateStates();

    this.requestService.getAuthGroup().subscribe({
      next: data => {
        this.authGroups = data;
        // console.log(this.authGroups);
      }
    })

    this.requestService.getUserDepartamento().subscribe({
      next: data => {
        this.departamentos = data;
      }
    })

    this.requestService.getTiposPago().subscribe({
      next: data => {
        this.tiposPago = data;
        this.tiposPagoCredito = data.filter(tipo => tipo.tipo_movimiento == -1)
        // console.log(this.tiposPagoCredito);

      }
    })

    this.requestService.getDocumentTypes().subscribe({
      next: data => {
        this.tiposDocumento = data;
        // console.log(this.tiposDocumento);

      }
    })

    this.requestService.getTiposStatus().subscribe({
      next: data => {
        this.tiposStatus = data;
      }
    })

    this.cargarSolicitudes();
  }

  esEditable(solicitud: Folio) {//chequea si una solicitud se puede editar por el usuario actual según su estado (chequea grupo y direccion)
    if (solicitud.status_detalle?.es_status_abierto) {
      return this.usuario.groups.includes(solicitud.status_detalle?.visible_rol) && (solicitud.status_detalle?.visible_departamento == this.usuario.direccion_id || solicitud.status_detalle?.visible_rol == 10)
    }
    return solicitud.usuarios_asignados!.includes(this.usuario.id) && this.usuario.groups.includes(solicitud.status_detalle?.visible_rol) && (solicitud.status_detalle?.visible_departamento == this.usuario.direccion_id || solicitud.status_detalle?.visible_rol == 10)
  }

  esEstadoExterno(): boolean {
    return this.solicitudEnfocada!.status_detalle!.visible_rol == 10
  }

  // cargarSolicitudes() {
  //   this.cargandoSolicitudes = true;

  //   this.requestService.getSolicitudesAsignadas(this.usuario.id).subscribe({
  //     next: response => {
  //       this.cargandoSolicitudes = false;
  //       this.solicitudesPendientes = response.solicitudes;
  //       this.usuario.direccion_id = response.direccion_id;
  //       this.setVista('pendientes');
  //     },
  //     error: error => {
  //       this.cargandoSolicitudes = false;
  //       Toast.fire({
  //         text: 'Ocurrió un error al obtener las solicitudes (' + error.status + ')',
  //         icon: 'error'
  //       })
  //     }
  //   })

  //   /*this.requestService.getFoliosFiltro(this.formAuth.value.departamento, this.formAuth.value.rol).subscribe({
  //     next: response => {
  //       this.cargandoSolicitudes = false;
  //       this.solicitudesPendientes = response;
  //       this.setVista('pendientes');

  //     },
  //     error: error => {
  //       this.cargandoSolicitudes = false;
  //     }
  //   })*/
  // }


  cargarSolicitudes(folioType?: string, searchQuery?: string, page: number = 1, statusSolicitud: number =  1): void {
    this.cargandoSolicitudes = true;
    this.currentPage = page;

    this.requestService.getSolicitudesAsignadasExtended(
      this.usuario.id,
      folioType,
      searchQuery,
      page,
      this.itemsPerPage,
      statusSolicitud,
    ).subscribe({
      next: (response) => {
        this.cargandoSolicitudes = false;

        this.solicitudesPendientes = response.solicitudes;
        this.usuario.direccion_id = response.direccion_id;
        this.filteredSolicitudes = [...this.solicitudesPendientes];
        this.solicitudesBandeja = [...this.filteredSolicitudes];

        // Actualizar información de paginación
        this.totalItems = response.pagination.total_items;
        this.totalPages = response.pagination.total_pages;

        if(statusSolicitud != 41){
          //this.setVista('pendientes');
          this.vistaPendientes = true;
        }
      },
      error: (error) => {
        this.cargandoSolicitudes = false;
        console.error('Error fetching solicitudes:', error);

        this.Toast.fire({
          text: `Ocurrió un error al obtener las solicitudes (${error.status})`,
          icon: 'error',
        });
      },
    });
  }

  cargarSolicitudesEnProceso(folioType?: string, searchQuery?: string, page: number = 1, statusSolicitud: number =  1): void {
    this.cargandoSolicitudes = true;
    this.currentPage = page;

    this.requestService.getSolicitudesAsignadasExtendedEnProceso(
      this.usuario.id,
      folioType,
      searchQuery,
      page,
      this.itemsPerPage,
      statusSolicitud,
    ).subscribe({
      next: (response) => {
        this.cargandoSolicitudes = false;

        this.solicitudesPendientes = response.solicitudes;
        this.usuario.direccion_id = response.direccion_id;
        this.filteredSolicitudes = [...this.solicitudesPendientes];
        this.solicitudesBandeja = [...this.filteredSolicitudes];

        // Actualizar información de paginación
        this.totalItems = response.pagination.total_items;
        this.totalPages = response.pagination.total_pages;
      },
      error: (error) => {
        this.cargandoSolicitudes = false;
        console.error('Error fetching solicitudes:', error);

        this.Toast.fire({
          text: `Ocurrió un error al obtener las solicitudes (${error.status})`,
          icon: 'error',
        });
      },
    });
  }


  // Manejo del scroll
//  scrollBandejas(event: any): void {
  //  const element = event.target;
  //  const atBottom = element.scrollHeight - element.scrollTop <= element.clientHeight + 100;

  //  if (atBottom && !this.loadingMore && !this.allItemsLoaded) {
    //  this.cargarSolicitudes(undefined, undefined, this.currentPage + 1, true);
  //  }
  //}

  cambiarPagina(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      if(this.vistaPendientes){
        this.cargarSolicitudes(undefined, undefined, page);
      }
      if(this.vistaEnProceso){
        this.cargarSolicitudesEnProceso(undefined, undefined, page);
      }
      if(this.vistaConfirmados){
        this.cargarSolicitudes(undefined, undefined, page, 41);
      }
    }
  }

  cambiarItemsPorPagina(event: any): void {
    this.itemsPerPage = event.target.value;
    this.currentPage = 1; // Reset to first page

    if(this.vistaPendientes){
      this.cargarSolicitudes();
    }
    if(this.vistaEnProceso){
      this.cargarSolicitudesEnProceso();
    }
    if(this.vistaConfirmados){
      this.cargarSolicitudes(undefined, undefined, 1, 41);
    }
  }



// onFolioTypeChange(event: Event): void {
//     const target = event.target as HTMLSelectElement;
//     const folioType = target.value === 'All' ? undefined : target.value;

//     console.log(`Selected folioType: ${folioType}`);
//     this.cargarSolicitudes(folioType);
// }


onFolioTypeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedFolioType = target.value;
    this.cargarSolicitudes(this.selectedFolioType === 'All' ? '' : this.selectedFolioType, this.searchQuery);
}

applySearch(): void {
  if(this.vistaPendientes){
    this.cargarSolicitudes(this.selectedFolioType === 'All' ? '' : this.selectedFolioType, this.searchQuery);
  }
  if(this.vistaEnProceso){
    this.cargarSolicitudesEnProceso(this.selectedFolioType === 'All' ? '' : this.selectedFolioType, this.searchQuery);
  }
  if(this.vistaConfirmados){
    this.cargarSolicitudes(this.selectedFolioType === 'All' ? '' : this.selectedFolioType, this.searchQuery, 1, 41);
  }
}
  filterByFolioType(selectedValue: string): void {
    if (selectedValue === 'All') {
      this.filteredSolicitudes = [...this.solicitudesPendientes];
    } else {
      this.filteredSolicitudes = this.solicitudesPendientes.filter(
        solicitud => solicitud.tipo_tramite === selectedValue
      );
    }
  }

  // Filter logic moved into a separate function
  applyFilter(selectedValue: string) {
    if (selectedValue === 'All') {
      this.filteredSolicitudes = [...this.solicitudesPendientes];
    } else {
      this.filteredSolicitudes = this.solicitudesPendientes.filter(
        solicitud => solicitud.tipo_tramite === selectedValue
      );
    }

    // Manually trigger change detection to update UI
    this.changeDetector.detectChanges();
  }

  getTipoPersona(id: number) {
    // console.log(id);
    if (id === 1) return 'Persona Individual'
    else return 'Persona Jurídica'
  }

  getTipoPersonaTitulo(id: number) {
    // console.log(id);
    if (id === 1) return 'Solicitante'
    else return 'Representante Legal'
  }

  getNombreRol(id: number): string {
    return this.authGroups.find(rol => rol.id == id)?.name || '';
  }

  getUserDepartamento(id: number): string {
    return this.departamentos.find(dep => dep.direccion_id == id)?.descripcion || '';
  }

  redirectClick(ruta: string, args?: string) {
    if (!args) {
      this.router.navigate([ruta])
    } else {
      this.router.navigate([ruta], { queryParams: { folio_id: args } })
    }
  }

  resetPanel() {
    this.panelColapsado = true;
    setTimeout(() => {
      this.solicitudEnfocada = undefined;
      this.vistaLista = '';
      this.vistaPanel = 'info'
      this.datosSolicitud = true;
    }, 300);
  }

  setVistaPanel(seleccionado: string) {
    if (this.vistaPanel == '') {
      this.vistaPanel = seleccionado;
    } else {
      this.vistaPanel = '';
      setTimeout(() => {
        this.vistaPanel = seleccionado;
      }, 300);
    }
  }

  setFormSeguimiento() {
    this.setVistaPanel('form-seg')
    this.formSeguimiento.patchValue({
      folio_id: this.solicitudEnfocada?.id,
      id_usuario: this.usuario.id,
      nombre_archivo: null,
      archivo: null
    })

    this.fileSeguimientoForm = undefined
  }

  setFormObservacion() {
    this.setVistaPanel('form-obs')
    this.formObservacion.patchValue({
      folio_id: this.solicitudEnfocada?.id,
      id_usuario: this.usuario.id
    })
  }

  onFileSeguimientoChange(event: any) {
    this.fileSeguimientoForm = event.target.files[0];//recibe el archivo cargado

    if (this.fileSeguimientoForm) {//si se cargó un archivo

      this.fileSeguimientoName = this.fileSeguimientoForm.name;
      const reader = new FileReader();
      reader.onload = () => {

        this.blobSeguimientoForm = new Blob([reader.result as ArrayBuffer], { type: this.fileSeguimientoForm!.type });
      }
      reader.readAsArrayBuffer(this.fileSeguimientoForm);

    } else {
      this.blobSeguimientoForm = undefined;
    }

    this.formSeguimiento.patchValue({
      nombre_archivo: this.fileSeguimientoForm?.name
    })
  }

  submitSeguimiento() {
    console.log(this.formSeguimiento.value);
    this.formSubmitted = true;
    this.requestService.postSeguimiento(this.formSeguimiento.value).subscribe({
      next: response => {
        let seguimiento = { ...response };
        if (this.formSeguimiento.value.nombre_archivo) {//guardando documento de seguimiento
          this.fileUploadService.uploadFile(this.fileSeguimientoForm!, '13', this.solicitudEnfocada!.id, this.usuario.id, response.id).subscribe({
            next: response => {
              this.formSubmitted = false;
              ModalSimple.fire({
                icon: 'success',
                text: 'Se guardó el seguimiento y su documento exitosamente.'
              }).then(result => {
                this.solicitudEnfocada?.seguimientos?.push(seguimiento)

                this.setVistaPanel('acciones')

                this.formSeguimiento.reset()
              })
            },
            error: error => {
              this.formSubmitted = false;
              ModalSimple.fire({
                icon: 'error',
                text: 'Ocurrió un error al guardar el documento.'
              })
            }
          })


        } else {//si no hay que guardar documento
          this.formSubmitted = false;
          ModalSimple.fire({
            icon: 'success',
            text: 'Se guardó el seguimiento exitosamente.'
          }).then(result => {
            this.solicitudEnfocada?.seguimientos?.push(response)

            this.setVistaPanel('acciones')

            this.formSeguimiento.reset()
          })
        }
      },
      error: error => {
        this.formSubmitted = false;
        ModalSimple.fire({
          icon: 'error',
          text: 'Ocurrió un error al guardar el seguimiento.'
        })
      }
    })
  }

  submitObservacion() {

    this.requestService.postObservacion(this.formObservacion.value).subscribe({
      next: response => {
        ModalSimple.fire({
          icon: 'success',
          text: 'Se guardó la observación exitosamente.'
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

  getNombreUsuario(id: number): string {
    let usuario = this.usuarios.find(u => u.id == id);
    if (usuario) return usuario?.primer_nombre + ' ' + usuario?.primer_apellido
    return 'Desconocido'
  }

  setVista(vista: string) {
    switch (vista) {
      case 'pendientes':
        this.cargarSolicitudes();
        this.solicitudesBandeja = this.solicitudesPendientes;
        this.vistaConfirmados = false;
        this.vistaCancelados = false;
        this.vistaEnProceso = false;
        this.vistaPendientes = vista == 'pendientes';
        break;
      case 'confirmados':
        //this.pedidosBandeja = this.pedidosConfirmados;
        this.cargarSolicitudes(undefined, undefined, 1, 41);
        this.vistaPendientes = false;
        this.vistaCancelados = false;
        this.vistaEnProceso = false;
        this.vistaConfirmados = vista == 'confirmados';
        break;
      case 'cancelados':
        //this.pedidosBandeja = this.pedidosCancelados;
        this.vistaCancelados = vista == 'cancelados';
        break;
      case 'enProceso':
        this.cargarSolicitudesEnProceso();
        this.solicitudesBandeja = this.solicitudesPendientes;
        this.vistaPendientes = false;
        this.vistaConfirmados = false;
        this.vistaEnProceso = vista == 'enProceso';
        break;
      default:
        break;
    }
  }

  clickBandeja(solicitud: Folio) {

    if (this.solicitudEnfocada) {//si el panel no está vacío
      this.panelColapsado = true;

      setTimeout(() => {
        this.solicitudEnfocada = undefined;
        this.cargarDatosSolicitud(solicitud);
      }, 350);
    } else {
      this.cargarDatosSolicitud(solicitud);
    }
  }

  cargarDatosSolicitud(solicitud: Folio) {
    if (!solicitud.status_siguiente) {
      this.cargandoPanel = true;
      this.solicitudEnfocada = solicitud

      this.requestService.getFolioDetalle(solicitud.id).subscribe({
        next: response => {

          let userIDs = this.usuarios.map(u => u.id);
          let userRequests: Observable<any>[] = [];

          solicitud.historial_status.forEach(status => {
            if (!userIDs.includes(status.id_usuario)) {
              userRequests.push(this.requestService.getUser(status.id_usuario));
              userIDs.push(status.id_usuario);
            }
          });

          solicitud.seguimientos?.forEach(segui => {
            if (!userIDs.includes(segui.id_usuario)) {
              userRequests.push(this.requestService.getUser(segui.id_usuario));
              userIDs.push(segui.id_usuario);
            }
          });

          solicitud.observaciones?.forEach(obs => {
            if (!userIDs.includes(obs.id_usuario)) {
              userRequests.push(this.requestService.getUser(obs.id_usuario!));
              userIDs.push(obs.id_usuario);
            }
          });

          console.log(solicitud.solicitantsBucket);
          // this.filterSolicitantsBucket();

          //for applicants array
          if (Array.isArray(response.solicitants_bucket)) {
            this.solicitantsBucket = response.solicitants_bucket;
            console.log('solicitudEnfocada:', this.solicitudEnfocada); // Verify assignment
            setTimeout(() => {
              console.log(this.solicitantsBucket);
            }, 10)
            this.changeDetector.detectChanges();
          } else {
            console.warn('solicitantsBucket is not an array or missing:', response.solicitants_bucket);
            this.solicitantsBucket = []; // Fallback to empty array
          }
          // if (Array.isArray(response.solicitants_bucket) && response.solicitants_bucket.length > 0) {
          //   this.mainApplicant = response.solicitants_bucket[0]; // First one as main applicant
          //   this.otherApplicants = response.solicitants_bucket.slice(1); // Rest as other applicants

          //   console.log('Main Applicant:', this.mainApplicant);
          //   console.log('Other Applicants:', this.otherApplicants);

          //   this.changeDetector.detectChanges(); // Ensure the view reflects the changes
          // } else {
          //   console.warn('solicitantsBucket is not an array or is empty:', response.solicitants_bucket);
          //   this.mainApplicant = null;
          //   this.otherApplicants = [];
          // }
          //for applicants array

          solicitud = response;

          if (userRequests.length === 0) {
            this.finCargaSolicitud(solicitud);
          } else {
            forkJoin(userRequests).subscribe({
              next: response => {
                this.usuarios = this.usuarios.concat(response);
                this.finCargaSolicitud(solicitud);
              },
              error: error => {
                this.cargandoPanel = false;
                Toast.fire({
                  text: 'Ocurrió un error al cargar la solicitud.',
                  icon: 'error'
                });
              }
            });
          }

          // New API calls here after solicitud is retrieved
          this.requestService.getFolioTipoTramite(solicitud.id).subscribe({
            next: (data) => {
              // Assuming the data is an array and we need the first element
              this.folioTipoTramite = data[0];
              console.log('Folio Tipo Tramite:', this.folioTipoTramite);

              this.requestService.getDireccionInmuebleByFolio(solicitud.id).subscribe({
                next: (data) => {
                  this.direccionInmueble = data;
                  console.log('Dirección Inmueble:', this.direccionInmueble);
                },
                error: (err) => {
                  console.error('Error fetching direccion inmueble:', err);
                }
              })

              // Check if the tipo_tramite is 'C' and fetch cesion details
              this.loadDetailsByFolio(solicitud);
            },
            error: (err) => {
              console.error('Error fetching folio tipo tramite:', err);
            }
          });
        },
        error: error => {
          this.cargandoPanel = false;
          Toast.fire({
            text: 'Ocurrió un error al cargar la solicitud.',
            icon: 'error'
          });
        }
      });
    } else {
      this.solicitudEnfocada = solicitud;
      setTimeout(() => {
        this.panelColapsado = false;
      }, 10);
    }
}

  finCargaSolicitud(solicitud: Folio) {
    this.cargandoPanel = false;

    this.solicitudEnfocada = solicitud;
    this.crearGantt();
    console.log(solicitud);
    let a = this.solicitudEnfocada.historial_status.findIndex(status => status.status == this.solicitudEnfocada?.status)

    if (a > 0) {
      this.statusAnterior = this.solicitudEnfocada.historial_status[a - 1].status
    } else {
      this.statusAnterior = undefined
    }

    setTimeout(() => {
      this.panelColapsado = false;
    }, 10);
  }

  deshabilitarAsignar(): boolean {
    switch (this.solicitudEnfocada!.status) {

      case '3.1'://si es 3.1, deshabilitar si no se ha generado el correlativo
        return this.solicitudEnfocada?.cuenta?.correlativo == ''
        break;

      default:
        break;
    }

    return false
  }

  setPasoSiguiente() {
    if (this.solicitudEnfocada?.status == '6.5') {//interfaz específica para asignar a sede
      this.modalSede();
    } else {
      this.modalPasoSiguiente()
    }
  }

  setPasoAnterior() {
    ModalConfirmar.fire({
      text: '¿Devolver solicitud al estado anterior?',
      confirmButtonText: 'Confirmar'
    }).then(result => {
      if (result.isConfirmed && this.statusAnterior) {
        this.solicitudEnfocada?.historial_status.push({
          fecha: new Date().toISOString(),
          id_usuario: this.usuario?.id,
          status: this.statusAnterior
        })
        let infoEditada: FolioForm = {
          status: this.statusAnterior,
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
    })
  }

  modalPasoSiguiente() {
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
        if (result.isConfirmed) {//si se eligió el paso siguiente
          if (this.solicitudEnfocada?.status_siguiente?.es_status_abierto || this.solicitudEnfocada?.status_siguiente?.fue_asignado) {//si no es necesario asignar
            this.putPasoSiguiente();
          } else if (this.solicitudEnfocada!.status_siguiente!.usuarios && this.solicitudEnfocada!.status_siguiente!.usuarios.length > 0) {//si hay que asignar y hay usuarios
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_siguiente!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_siguiente!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_siguiente!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.putPasoSiguiente()
            }, dismiss => { })//si no se asigna el usuario, no hacer nada
          } else {//si hay que asignar y no hay usuarios
            ModalSimple.fire({
              text: this.solicitudEnfocada?.sede_asignada && this.solicitudEnfocada.status_siguiente?.visible_departamento == 3 ? //si va a departamento técnico y ya hay una sede asignada
                'No existen usuarios en los roles especificados para asignar. (' + this.getNombreRol(this.solicitudEnfocada!.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_siguiente!.visible_departamento) + ' de ' + this.getNombreRol(this.solicitudEnfocada.sede_asignada) + ')' :
                'No existen usuarios en los roles especificados para asignar. (' + this.getNombreRol(this.solicitudEnfocada!.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_siguiente!.visible_departamento) + ')',
              icon: 'info'
            })
          }/*
          if (!this.solicitudEnfocada!.status_siguiente!.es_status_abierto && this.solicitudEnfocada!.status_siguiente!.usuarios && this.solicitudEnfocada!.status_siguiente!.usuarios.length > 0) {
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_siguiente!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_siguiente!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_siguiente!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.putPasoSiguiente()
            }, dismiss => { })
          } else {//si no es necesario asignar
            this.putPasoSiguiente()
          }*/
        } else if (result.isDenied) {//si se eligió el paso alternativo
          if (this.solicitudEnfocada?.status_alternativo?.es_status_abierto || this.solicitudEnfocada?.status_alternativo?.fue_asignado) {//si no es necesario asignar
            this.putPasoAlternativo();
          } else if (this.solicitudEnfocada!.status_alternativo!.usuarios && this.solicitudEnfocada!.status_alternativo!.usuarios.length > 0) {//si hay que asignar y hay usuarios
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_alternativo!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_alternativo!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_alternativo!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.putPasoAlternativo();
            }, dismiss => { })//si no se asigna el usuario, no hacer nada
          } else {//si hay que asignar y no hay usuarios
            ModalSimple.fire({
              text: this.solicitudEnfocada?.sede_asignada && this.solicitudEnfocada.status_alternativo?.visible_departamento == 3 ? //si va a departamento técnico y ya hay una sede asignada
                'No existen usuarios en los roles especificados para asignar. (' + this.getNombreRol(this.solicitudEnfocada!.status_alternativo!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_alternativo!.visible_departamento) + ' de ' + this.getNombreRol(this.solicitudEnfocada.sede_asignada) + ')' :
                'No existen usuarios en los roles especificados para asignar. (' + this.getNombreRol(this.solicitudEnfocada!.status_alternativo!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_alternativo!.visible_departamento) + ')',
              icon: 'info'
            })
          }
          /*
          if (!this.solicitudEnfocada!.status_alternativo!.es_status_abierto && this.solicitudEnfocada!.status_alternativo!.usuarios && this.solicitudEnfocada!.status_alternativo!.usuarios.length > 0) {
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_alternativo!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_alternativo!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_alternativo!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.putPasoAlternativo()
            }, dismiss => { })
          } else {//si no es necesario asignar
            this.putPasoAlternativo()
          }*/
        }
      })

    } else {//opcion solo una transición
      ModalConfirmar.fire({
        text: '¿Enviar solicitud al siguiente estado?',
        confirmButtonText: this.solicitudEnfocada!.status_siguiente!.visible_rol == 10 && this.solicitudEnfocada!.status_siguiente!.visible_departamento == 1 ?
          'Sí (Se enviará al solicitante)' :
          'Sí (Se enviará a ' + this.getNombreRol(this.solicitudEnfocada!.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_siguiente!.visible_departamento) + ')'
      }).then(result => {
        if (result.isConfirmed) {
          if (this.solicitudEnfocada?.status_siguiente?.es_status_abierto || this.solicitudEnfocada?.status_siguiente?.fue_asignado) {//si no es necesario asignar
            this.putPasoSiguiente();
          } else if (this.solicitudEnfocada!.status_siguiente!.usuarios && this.solicitudEnfocada!.status_siguiente!.usuarios.length > 0) {//si hay que asignar y hay usuarios
            const modalRef = this.modalService.open(ModalAsignarUsuarioComponent, { centered: true, size: 'md' });

            modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_siguiente!.usuarios;
            modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
            modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_siguiente!.visible_rol;
            modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_siguiente!.visible_departamento;
            modalRef.componentInstance.id_usuario_actual = this.usuario.id;
            modalRef.result.then(close => {//si se asigna el usuario, cambiar estado
              this.putPasoSiguiente()
            }, dismiss => { })//si no se asigna el usuario, no hacer nada
          } else {//si hay que asignar y no hay usuarios
            ModalSimple.fire({
              text: this.solicitudEnfocada?.sede_asignada && this.solicitudEnfocada.status_siguiente?.visible_departamento == 3 ? //si va a departamento técnico y ya hay una sede asignada
                'No existen usuarios en los roles especificados para asignar. (' + this.getNombreRol(this.solicitudEnfocada!.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_siguiente!.visible_departamento) + ' de ' + this.getNombreRol(this.solicitudEnfocada.sede_asignada) + ')' :
                'No existen usuarios en los roles especificados para asignar. (' + this.getNombreRol(this.solicitudEnfocada!.status_siguiente!.visible_rol) + ' de ' + this.getUserDepartamento(this.solicitudEnfocada!.status_siguiente!.visible_departamento) + ')',
              icon: 'info'
            })
          }
          /*
          if (!this.solicitudEnfocada!.status_siguiente!.es_status_abierto && this.solicitudEnfocada!.status_siguiente!.usuarios && this.solicitudEnfocada!.status_siguiente!.usuarios.length > 0) {

          } else {//si no es necesario asignar
            this.putPasoSiguiente()
          }*/
        }
      })
    }
  }

  modalSede() {
    const modalRef = this.modalService.open(ModalAsignarSedeComponent, { centered: true, size: 'md' });

    modalRef.componentInstance.usuarios = this.solicitudEnfocada!.status_siguiente!.usuarios;
    modalRef.componentInstance.folio_id = this.solicitudEnfocada!.id;
    modalRef.componentInstance.rol_id = this.solicitudEnfocada!.status_siguiente!.visible_rol;
    modalRef.componentInstance.direccion_id = this.solicitudEnfocada!.status_siguiente!.visible_departamento;
    modalRef.componentInstance.id_usuario_actual = this.usuario.id;
    modalRef.result.then(close => {//si se asignó cambiar estado
      this.putPasoSiguiente()
    }, dismiss => { })
  }

  putPasoSiguiente() {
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

  putPasoAlternativo() {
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

  devolverSolicitante() {
    ModalConfirmar.fire({
      text: '¿Devolver solicitud a solicitante?',
      confirmButtonText: 'Sí (Se devolverá al solicitante)'
    }).then(result => {
      if (result.isConfirmed) {
        this.solicitudEnfocada?.historial_status.push({
          fecha: new Date().toISOString(),
          id_usuario: this.usuario?.id,
          status: '0'
        })
        let infoEditada: FolioForm = {
          status: '0',
          status_anterior: this.solicitudEnfocada?.status!,
          historial_status: this.solicitudEnfocada?.historial_status
        }
        this.formSubmitted = true;
        this.requestService.putFolio(this.solicitudEnfocada!.id, infoEditada).subscribe({
          next: response => {
            this.formSubmitted = false;
            Toast.fire({
              text: 'Se envió la solicitud exitosamente.'
            })
            this.cargarSolicitudes();
            this.solicitudEnfocada = undefined;
          },
          error: error => {
            this.formSubmitted = false;
            Toast.fire({
              text: 'Ocurrió un error al enviar la solicitud.',
              icon: 'error'
            })
            this.cargarSolicitudes();
            this.solicitudEnfocada = undefined;
          }
        })

      }
    })
  }

  enviarDesdeExterno() {
    ModalConfirmar.fire({
      text: '¿Devolver solicitud al personal de OCRET?',
      confirmButtonText: '<i class="fa-solid fa-circle-check"></i>Sí'
    }).then(result => {
      if (result.isConfirmed) {
        this.solicitudEnfocada?.historial_status.push({
          fecha: new Date().toISOString(),
          id_usuario: this.usuario?.id,
          status: this.solicitudEnfocada?.status_anterior!,
        })
        let infoEditada: FolioForm = {
          status: this.solicitudEnfocada?.status_anterior!,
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
    })
  }

  setLista(tipo: string) {
    console.log(this.solicitudEnfocada)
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

  crearCuentaBancaria() {
    ModalConfirmar.fire({
      text: '¿Crear expediente de pagos para esta solicitud?'
    }).then(result => {
      if (result.isConfirmed) {
        let cuenta: CuentaBancariaForm = {
          id_solicitud: this.solicitudEnfocada!.id,
          id_solicitante: this.solicitudEnfocada!.solicitante!.id,
          saldo_actual: 0,
          estado: 'a'
        }
        this.formSubmitted = true
        this.requestService.postCuentaBancaria(cuenta).subscribe({
          next: (response: any) => {
            this.requestService.getCuentaBancaria(response.id_cuenta_bancaria).subscribe({
              next: response => {
                this.formSubmitted = false;
                ModalSimple.fire({
                  text: 'Se creó el expediente exitosamente.',
                  icon: 'success'
                })

                this.solicitudEnfocada!.cuenta = response;
              },
              error: error => {
                this.formSubmitted = false;
                let a = this.solicitudEnfocada!.id;
                this.clickBandeja(this.solicitudEnfocada!)
              }
            })
          },
          error: error => {
            this.formSubmitted = false;
            ModalSimple.fire({
              text: 'Ocurrió un error al crear el expediente',
              icon: 'error'
            })
          }
        })
      }
    })
  }

  getTipoMov(id: number): string {
    return this.tiposPago.find(t => t.id_tipo_detalle_pago == id)?.descripcion || 'N/A'
  }

  getTipoDoc(id: string): string {
    let id_t = parseInt(id);
    return this.tiposDocumento.find(t => t.id == id_t)?.document_type || 'N/A'
  }

  getTiposStatus(id: string): string {
    return this.tiposStatus.find(t => t.id == id)?.descripcion || 'N/A'
  }

  getTipoSolicitante(type: number): string {
    const types = {
      1: 'Solicitante',
      2: 'Fiador',
      3: 'Solicitante adicional'
    };
    return types[type] || 'Desconocido';
  }

  onFilePagoChange(event: any) {
    this.filePagoForm = event.target.files[0];//recibe el archivo cargado

    if (this.filePagoForm) {//si se cargó un archivo

      this.filePagoName = this.filePagoForm.name;
      const reader = new FileReader();
      reader.onload = () => {

        this.blobPagoForm = new Blob([reader.result as ArrayBuffer], { type: this.filePagoForm!.type });
      }
      reader.readAsArrayBuffer(this.filePagoForm);

    } else {
      this.blobPagoForm = undefined;
    }

    this.formPago.patchValue({
      nombre_archivo: this.filePagoForm?.name
    })
  }

  crearPago() {

    ModalConfirmar.fire({
      text: '¿Añadir este movimiento a la solicitud?'
    }).then(result => {
      if (result.isConfirmed) {
        let pago: PagoForm = {
          cuenta_bancaria: this.solicitudEnfocada?.cuenta?.id_cuenta_bancaria!,
          monto: this.formPago.value.monto,
          id_tipo_pago: this.formPago.value.id_tipo_pago,
          id_usuario_creado: this.usuario.id
        }

        this.formSubmitted = true
        this.requestService.postPago(pago).subscribe({
          next: (response: any) => {
            let nuevoPago = { ...response };
            console.log(nuevoPago);

            let deuda: HistorialDeudaForm = {
              cuenta_bancaria: this.solicitudEnfocada?.cuenta?.id_cuenta_bancaria!,
              descripcion: this.formPago.value.descripcion,
            }
            //CREAR HISTORIAL DEUDA Y ASOCIAR, SI NO HAY NINGUN PAGO, SETEAR SALDO INICIAL
            if (!this.solicitudEnfocada?.movimientos || this.solicitudEnfocada?.movimientos?.length == 0) {//si es el primero
              deuda.saldo_inicial = this.formPago.value.monto
              deuda.saldo_actual = this.formPago.value.monto
              deuda.id_pago = nuevoPago.id_pago
            } else {//si no es el primero
              deuda.saldo_inicial = this.solicitudEnfocada.movimientos[0].historial_deuda?.saldo_inicial!

              //calculando siguiente saldo segun tipo de movimiento
              deuda.saldo_actual = (parseFloat(this.solicitudEnfocada.movimientos[0].historial_deuda!.saldo_inicial!) + this.formPago.value.monto * this.tiposPago!.find(t => t.id_tipo_detalle_pago == this.formPago.value.id_tipo_pago)!.tipo_movimiento!).toString()
              deuda.id_pago = nuevoPago.id_pago
            }

            this.requestService.postHistorialDeuda(deuda).subscribe({
              next: response => {
                let historialDeuda = response;

                if (this.formPago.value.nombre_archivo) {//guardando documento de pago
                  this.fileUploadService.uploadFile(this.filePagoForm!, '14', this.solicitudEnfocada!.id, this.usuario.id, nuevoPago.id_pago).subscribe({
                    next: response => {
                      this.formSubmitted = false;
                      ModalSimple.fire({
                        text: 'Se añadió el movimiento y se adjuntó el documento exitosamente.',
                        icon: 'success'
                      }).then(result => {
                        this.setVistaPanel('pagos')
                      })

                      nuevoPago.historial_deuda = historialDeuda
                      nuevoPago.documento = response;
                      console.log(nuevoPago);
                      console.log(response);


                      if (this.solicitudEnfocada?.movimientos) {
                        this.solicitudEnfocada.movimientos.push(nuevoPago)
                      } else {
                        this.solicitudEnfocada!.movimientos = [];
                        this.solicitudEnfocada!.movimientos.push(nuevoPago)
                      }
                    },
                    error: error => {
                      this.formSubmitted = false;
                      ModalSimple.fire({
                        text: 'Ocurrió un error al agregar el movimiento.',
                        icon: 'error'
                      })
                    }
                  })

                } else {//si no hay que guardar documento
                  this.formSubmitted = false;
                  ModalSimple.fire({
                    text: 'Se añadió el movimiento exitosamente.',
                    icon: 'success'
                  }).then(result => {
                    this.setVistaPanel('pagos')
                  })

                  nuevoPago.historial_deuda = response
                  if (this.solicitudEnfocada?.movimientos) {
                    this.solicitudEnfocada.movimientos.push(nuevoPago)
                  } else {
                    this.solicitudEnfocada!.movimientos = [];
                    this.solicitudEnfocada!.movimientos.push(nuevoPago)
                  }
                }
              },
              error: error => {
                this.formSubmitted = false;
                ModalSimple.fire({
                  text: 'Ocurrió un error al agregar el movimiento.',
                  icon: 'error'
                })
              }
            })

          },
          error: error => {
            this.formSubmitted = false;
            ModalSimple.fire({
              text: 'Ocurrió un error al agregar el movimiento.',
              icon: 'error'
            })
          }
        })
      }
    })
  }

  cancelarPago() {
    this.formPago.reset()
    this.setVistaPanel('pagos')
  }

  abrirDocumento(doc: FileStorage) {
    let url = this.requestService.linkDocumento(doc)
    console.log(url);

    window.open(url, '_blank');
  }

  crearGantt() {

    this.ganttData = this.solicitudEnfocada?.historial_status.map((status, index) => {
      const nextStatus = this.solicitudEnfocada?.historial_status[index + 1];
      return {
        TaskID: index + 1,
        TaskName: this.getTiposStatus(status.status),
        StartDate: new Date(status.fecha),
        EndDate: nextStatus ? new Date(nextStatus.fecha) : new Date(),
        Progress: 100,
        subtasks: []
      };
    });

    console.log(this.ganttData);

    this.taskFields = {
      id: 'TaskID',
      name: 'TaskName',
      startDate: 'StartDate',
      endDate: 'EndDate',
      duration: 'Duration',
      progress: 'Progress',
      dependency: 'Predecessor',
      child: 'subtasks'
    };

    this.timelineSettings = {
      timelineViewMode: 'Week',
      weekStartDay: 1
    }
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

  descargarConsolidado() {
    const userId = this.solicitudEnfocada?.user_id;
    const folioId = this.solicitudEnfocada?.id;
    if (userId !== undefined) {
      this.requestService.descargarConsolidado(userId,folioId);
    } else {
      console.error('El ID del usuario no está definido.');
    }
  }

  eliminarDocumento(doc: FileStorage, solicitudId: any, seguimiento: any) {
    ModalEliminar.fire({
      text: '¿Eliminar este documento?'
    }).then(result => {
      if (result.isConfirmed) {
        this.loading = true;

        // Eliminar el documento temporalmente del array de documentos para que se oculten los botones
        const docIndex = seguimiento.documentos.findIndex(d => d.id === doc.id);
        if (docIndex !== -1) {
          seguimiento.documentos.splice(docIndex, 1);
        }

        this.requestService.eliminarDocumento(doc.id).subscribe({
          next: response => {
            this.loading = false;

            ModalSimple.fire({ text: 'Se eliminó el documento exitosamente' });

            // Actualizar solo la solicitud afectada
            this.actualizarSolicitud(solicitudId.id);
          },
          error: error => {
            this.loading = false;

            // Si hubo un error, volvemos a agregar el documento al array
            seguimiento.documentos.splice(docIndex, 0, doc);

            Toast.fire({ text: 'Ocurrió un error al eliminar el documento', icon: 'error' });
          }
        });
      }
    });
  }



  actualizarSolicitud(solicitudId: string) {
    this.requestService.getFolioDetalle(solicitudId).subscribe({
      next: response => {
        // Encuentra la solicitud afectada y actualiza sus datos sin recargar todo
        const index = this.solicitudesPendientes.findIndex(s => s.id === solicitudId);
        if (index !== -1) {
          this.solicitudesPendientes[index] = response;
        }
      },
      error: error => {
        Toast.fire({
          text: 'Ocurrió un error al actualizar la solicitud (' + error.status + ')',
          icon: 'error'
        });
      }
    });
  }

  typeRateMap: { [key: number]: string } = {
    1: 'Océanos',
    2: 'Lagos y Ríos'
  };

  guateStates() {
    this.requestService.getDepartments().subscribe({
      next: (response: Department[]) => this.departments = response,
      error: (error) => console.log(error)
    });

    this.requestService.getMunicipalities().subscribe({
      next: (response: Municipality[]) => this.municipalities = response,
      error: (error) => console.log(error)
    });
  }

  getDepartmentName(id: number): string {
    const department = this.departments.find(dep => dep.id === id);
    return department ? department.departamento_name : '';
  }

  getMunicipalityName(id: number): string {
    const municipality = this.municipalities.find(mun => mun.id === id);
    return municipality ? municipality.nombre_municipio : '';
  }

  loadDetailsByFolio(solicitud: any) {
    if (!this.folioTipoTramite) return;

    const folioId = solicitud.id;

    this.
      getTipoTramiteDetails(folioId, this.folioTipoTramite.tipo_tramite)
      .pipe(
        tap((details) => console.log('Details:', details)), // Debugging log
        catchError((error) => {
          console.error('Error fetching details:', error);
          return of([]); // Return empty array on error to avoid breaking UI
        })
      )
      .subscribe((details) => {
        this.details = details;
      });
  }

  // Refactor request service to include logic for different tipos
  getTipoTramiteDetails(folioId: number, tipoTramite: string) {
    switch (tipoTramite) {
      case 'C':
        return this.requestService.getCesionDetailByFolio(folioId);
      case 'S':
        return forkJoin({
          sucesionData: this.requestService.getSucesionDetailByFolio(folioId),
          herederosData: this.requestService.getSucesionHerederoByFolio(folioId) // Assuming this is the second service
        });
      case 'P':
        return this.requestService.getProrrogaDetailByFolio(folioId);
      case 'A':
        return this.requestService.getDireccionInmuebleByFolio(folioId);
      default:
        return of([]); // Return empty array for unsupported types
    }
  }

  getTipoTramiteLabel(code: string = ""): string {
    const match = this.folioTypes.find(f => f.value === code);
    return match ? match.label : code;
  }

  descargarSolicitud(){
    Swal.fire({
      title: 'Generando documento...',
      html: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>',
      didOpen: async () => {
        // Swal.close();
        await generarDocumentoSolicitud(this.fechaService, this.solicitudEnfocada, this.solicitantsBucket,
          this.municipalities, this.departments, this.direccionInmueble, this.folioTipoTramite, this.details);
        Swal.close();
      },
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false,
      showConfirmButton: false // Oculta el botón "OK"
    }).then();
  }

}
