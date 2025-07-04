import {Component, OnInit} from '@angular/core';
import {NgbDateStruct} from "@ng-bootstrap/ng-bootstrap";
import {Folio, FolioReporte} from "../../models/db-models/DB-models.model";
import {RequestService} from "../../services/request.service";
import {AuthService} from "../../services/auth.service";
import { ModalConfirmar, ModalEliminar, ModalSimple, Toast } from '../../models/swal.config';
import {FechaService} from "../../services/fecha.service";
import Swal from "sweetalert2";
import {FormBuilder, FormGroup} from "@angular/forms";
import {generarPDFreporteria} from "../../utils/generarPDFreporteria";
import {generarExcelReporteria} from "../../utils/generarExcelReporteria";

@Component({
  selector: 'app-reporteria',
  templateUrl: './reporteria.component.html',
  styleUrl: './reporteria.component.css'
})
export class ReporteriaComponent implements  OnInit {

  Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });
  usuario?: any;
  solicitudEnfocada?: FolioReporte;
  pedidoGuardado?: any;
  // @ts-ignore
  fechaInicio: NgbDateStruct;
  // @ts-ignore
  fechaFin: NgbDateStruct;
  cargandoSolicitudes: boolean = false;

  solicitudesPendientes: FolioReporte[] = [];
  solicitudesBandeja: FolioReporte[] = [];//lista mostrada en interfaz
  filteredSolicitudes: any[] = []; // For
  // Paginación
  currentPage = 1;
  itemsPerPage = 50;
  totalItems = 0;
  totalPages = 1;
  vistaPendientes = true;
  folioTypes = [
    { value: 'All', label: 'Todas' },
    { value: 'A', label: 'Solicitud de arrendamiento' },
    { value: 'C', label: 'Cesión' },
    { value: 'P', label: 'Prórroga' },
    { value: 'S', label: 'Sucesión' }
  ];

  formReporte!: FormGroup;


  constructor(private requestService: RequestService, public authService: AuthService, public fechaService: FechaService,
              private fb: FormBuilder) {

    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.usuario = data;
      },
      error: (error) => console.error(error)
    })
  }

  ngOnInit() {
    this.formReporte = this.fb.group({
      tipoTramite: ['todos']
    });
  }

  obtenerDatosFiltrado(){
   this.cargarSolicitudes(this.formReporte?.get('tipoTramite')?.value, this.formatearFecha(this.fechaInicio),
     this.formatearFecha(this.fechaFin));
  }

  cargarSolicitudes(folioType?: string, fechaInicio?: string, fechaFin?: string, searchQuery?: string, page: number = 1, statusSolicitud: number =  1): void {
    this.cargandoSolicitudes = true;
    this.currentPage = page;

    Swal.fire({
      title: 'Obteniendo solicitudes...',
      didOpen: () => {
        Swal.showLoading();
        this.requestService.getSolicitudesReporteria(
          this.usuario.id,
          folioType,
          fechaInicio,
          fechaFin,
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
            Swal.close();
          },
          error: (error) => {
            this.cargandoSolicitudes = false;
            console.error('Error fetching solicitudes:', error);

            this.Toast.fire({
              text: `Ocurrió un error al obtener las solicitudes (${error.status})`,
              icon: 'error',
            });
            Swal.close();
          },
        });
      },
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false
    })
  }


  getTipoTramiteLabel(code: string = ""): string {
    const match = this.folioTypes.find(f => f.value === code);
    return match ? match.label : code;
  }

  cambiarPagina(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.cargarSolicitudes(undefined, undefined, undefined,undefined,  page);
    }
  }

  cambiarItemsPorPagina(event: any): void {
    this.itemsPerPage = event.target.value;
    this.currentPage = 1; // Reset to first page
    this.cargarSolicitudes();
  }

  getFechaComoDate(fecha: NgbDateStruct): Date {
    return new Date(fecha.year, fecha.month - 1, fecha.day);
  }

  formatearFecha(fecha: NgbDateStruct): string {
    if (!fecha) return '';
    const dia = String(fecha.day).padStart(2, '0');
    const mes = String(fecha.month).padStart(2, '0');
    const anio = fecha.year;
    return `${dia}/${mes}/${anio}`;
  }

  generarPDF(){
    Swal.fire({
      title: 'Generando documento...',
      html: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>',
      didOpen: async () => {
        await generarPDFreporteria(this.solicitudesBandeja, this.fechaService);
        Swal.close();
      },
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false,
      showConfirmButton: false // Oculta el botón "OK"
    }).then();
  }

  generarExcel(){
    Swal.fire({
      title: 'Generando documento...',
      html: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>',
      didOpen: async () => {
        await generarExcelReporteria(this.solicitudesBandeja, this.fechaService);
        Swal.close();
      },
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false,
      showConfirmButton: false // Oculta el botón "OK"
    }).then();
  }

}
