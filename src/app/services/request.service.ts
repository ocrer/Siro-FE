import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';

import { environment } from '../../environments/environment';

import { AuthGroup, CoberturaServicio, CuentaBancaria, CuentaBancariaForm, Documento, DocumentType, EstadoForm, FileStorage, Folio, FolioForm, HistorialDeudaForm, PagoForm, ReferenciaForm, Servicio, Solicitud, SolicitudForm, TipoDetallePago, TipoEstado, TipoStatus, UserDepartamento } from '../models/db-models/DB-models.model';
import { Department, EthnicGroup, Municipality, Rate } from '../models/departments';
import { FechaService } from './fecha.service';

@Injectable({
  providedIn: 'root'
})
export class RequestService {
  private apiUrl = environment.apiUrl;
  private countriesUrl = 'assets/json/countries.json';

  constructor(private http: HttpClient, private fechaService: FechaService) { }


  getCountries(): Observable<any> {
    return this.http.get<any>(this.countriesUrl).pipe(
      map(response => response.countries.map((country: any) => ({
        name: country.name_es, // Nombre en español
        code: country.code_2
      })))
    );
  }

  postSolicitud(solicitud: SolicitudForm): Observable<any> {//crea una solicitud
    return this.http.post(`${this.apiUrl}/sit/solicitudes/`, solicitud);
  }

  getAllSolicitudes(): Observable<any> {//crea una solicitud

    return this.http.get<Solicitud[]>(`${this.apiUrl}/ocret/solicitudes/`);

  }

  getSolicitudJoin(tipo: number): Observable<any> {
    return this.http.get<Solicitud[]>(`${this.apiUrl}/sit/solicitudjoin_estado/${tipo}/`);
  }

  postServicio(servicio: Servicio): Observable<any> {
    return this.http.post(`${this.apiUrl}/sit/servicios/`, servicio);
  }

  getServicioSolicitud(id_solicitud: number): Observable<any> {
    return this.http.get<Servicio[]>(`${this.apiUrl}/sit/servicio/${id_solicitud}/`);
  }

  getDocumentoSolicitud(id_solicitud: number): Observable<any> {
    return this.http.get<Documento[]>(`${this.apiUrl}/sit/documento/${id_solicitud}/`);
  }

  postDocumento(documento: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/sit/documents/upload/`, documento);
  }

  getCoberturaServicio(): Observable<any> {
    return this.http.get<CoberturaServicio[]>(`${this.apiUrl}/sit/coberturaservicios/`);
  }

  postEstado(estado: EstadoForm): Observable<any> {
    estado.actual = true;
    estado.fecha = new Date().toISOString();
    estado.id_usuario = 1;
    return this.http.post(`${this.apiUrl}/sit/estados/`, estado);
  }

  getTiposEstado(): Observable<any> {
    return this.http.get<TipoEstado[]>(`${this.apiUrl}/sit/tipos_estado/`);
  }

  getDepartments(): Observable<Department[]> {
    return this.http.get<Department[]>(`${this.apiUrl}/api/user/departamentos-gt/`);
  }

  getMunicipalities(): Observable<Municipality[]> {
    return this.http.get<Municipality[]>(`${this.apiUrl}/api/user/municipios-gt/`);
  }

  getEthnics(): Observable<EthnicGroup[]> {
    return this.http.get<EthnicGroup[]>(`${this.apiUrl}/ocret/ethnic_groups/`);
  }

  getRates(): Observable<Rate[]> {
    return this.http.get<Rate[]>(`${this.apiUrl}/ocret/rates/`);
  }

  postMainFolios(folioData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/main_folios/`, folioData);
  }

  postSolicitant(solicitantData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/solicitants/`, solicitantData);
  }

  putSolicitant(solicitantData: any, id:number): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/solicitants/${id}/`, solicitantData);
  }

  // Create Address
  postAddress(addressData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/address_solicitants/`, addressData);
  }

  putAddress(addressData: any, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/address_solicitants/${id}/`, addressData);
  }

  // Create Inmueble Address
  getDireccionInmuebleByFolio(folioId: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/direccion_inmueble/?folio=${folioId}`;
    // console.log('Obteniendo dirección del inmueble desde:', url);
    return this.http.get(url);
  }

  postDireccionInmueble(addressData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/direccion_inmueble/`, addressData);
  }

  putDireccionInmueble(addressData: any, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/direccion_inmueble/${id}/`, addressData);
  }

  // Create Rate
  postRate(rateData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/rate_amounts/`, rateData).pipe(
      catchError(error => {
        console.error('Error sending rate data:', error);
        return throwError(() => new Error('Failed to send rate data'));
      })
    );
  }

  putRate(rateData: any, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/rate_amounts/${id}/`, rateData).pipe(
      catchError(error => {
        console.error('Error sending rate data:', error);
        return throwError(() => new Error('Failed to send rate data'));
      })
    );
  }

  // Create Reference
  postReference(referenceData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/personal_references/`, referenceData);
  }

  putReference(referencia: ReferenciaForm, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/personal_references/${id}/`, referencia);
  }

  // Files start
  uploadFile(file: File, contentType: string, userId: number, folioId: string): Observable<any> {
    const formData: FormData = new FormData();
    formData.append('file', file);
    formData.append('content_type', contentType);
    formData.append('user_id', userId.toString());
    formData.append('folio_id', folioId);
    return this.http.post(`${this.apiUrl}/ocret/file_storages/`, formData);
  }

  getDocumentList(): Observable<any> {
    return this.http.get<any[]>(`${this.apiUrl}/ocret/file_storages/`);
  }

  getDocumentById(documentId: number): Observable<any> {
    return this.http.get<Document>(`${this.apiUrl}/ocret/file_storages/${documentId}/`);
  }

  getFileUrl(fileName: string): string {
    return `${this.apiUrl}/serve-file/${fileName}`;
  }


  // Files end

  createDocument(documentFormData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/document/`, documentFormData);
  }

  getDocumentTypes(): Observable<any> {
    return this.http.get<DocumentType[]>(`${this.apiUrl}/ocret/document_types/`);
  }

  updateSolicitants(folioId: string, solicitants: any[]): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/update_solicitants/${folioId}/`, { solicitants });
  }

  updateReferences(folioId: string, references: any[]): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/update_references/${folioId}/`, { references });
  }

  updateRates(folioId: string, rates: any[]): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/update_rates/${folioId}/`, { rates });
  }


  // Users starts

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/list/`);
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user/list/${id}/`);
  }

  createUser(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/user/list/`, userData);
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/user/list/${id}/`, userData);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user/list/${id}/`);
  }


  getTiposStatus(): Observable<any> {
    return this.http.get<TipoStatus[]>(`${this.apiUrl}/ocret/tipos_status/`)
  }

  getUserDepartamento(): Observable<any> {
    return this.http.get<UserDepartamento[]>(`${this.apiUrl}/ocret/user_departamentos/`)
  }

  getAuthGroup(): Observable<any> {
    return this.http.get<AuthGroup[]>(`${this.apiUrl}/ocret/auth_group/`)
  }

  getFoliosFiltro(departamentoInterno: number, grupo: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/ocret/filtro-folios/?d=${departamentoInterno}&r=${grupo}`)
  }

  getFolioDetalle(id: string): Observable<any> {
    return this.http.get<Folio>(`${this.apiUrl}/ocret/folio-detalle/?id=${id}`)
  }

  putFolio(id: string, folio: FolioForm): Observable<any> {
    return this.http.put(`${this.apiUrl}/ocret/main_folios/${id}/`, folio)
  }

  postSeguimiento(seguimiento): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/seguimientos/`, seguimiento)
  }

  postObservacion(observacion): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/observaciones/`, observacion)
  }

  postAsignacion(asignacion): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/folio-rol-usuario-asignado/`, asignacion)
  }

  getSolicitudesAsignadas(id_usuario: number): Observable<any> {
    return this.http.get<Folio[]>(`${this.apiUrl}/ocret/solicitudes-asignadas/?u=${id_usuario}`)
  }

  postCuentaBancaria(dataSolicitud: CuentaBancariaForm): Observable<any>{
    return this.http.post(`${this.apiUrl}/ocret/cuentas/`, dataSolicitud)
  }

  getCuentaBancaria(id: number): Observable<any>{
    return this.http.get<CuentaBancaria>(`${this.apiUrl}/ocret/cuentas/${id}/`)
  }

  getTiposPago(): Observable<any>{
    return this.http.get<TipoDetallePago[]>(`${this.apiUrl}/ocret/tipos_detalles_pagos/`)
  }

  postPago(dataSolicitud: PagoForm): Observable<any>{
    return this.http.post(`${this.apiUrl}/ocret/pagos/`, dataSolicitud)
  }

  postHistorialDeuda(dataSolicitud: HistorialDeudaForm): Observable<any> {
    return this.http.post(`${this.apiUrl}/ocret/historial_deudas/`, dataSolicitud)
  }

  linkDocumento(file: FileStorage): string {
    return `${this.apiUrl}/ocret${file.file}`
  }

  eliminarDocumento(id: number): Observable<any>{
    return this.http.get(`${this.apiUrl}/ocret/eliminar-documento/${id}/`)
  }

  getUser(id: number): Observable<any>{
    return this.http.get(`${this.apiUrl}/ocret/view-all-users/${id}/`)
  }
  // Users ends

  /*postConvenio(convenio: ConvenioForm): Observable<any> {//crea un convenio
    return this.http.post(`${this.apiUrl}/sit/convenios/`, convenio);
  }

  getAllConvenios(pagina: number = 1): Observable<any> {//obtiene todos los convenios
    return this.http.get<Convenio[]>(`${this.apiUrl}/sit/convenios/?page=${pagina}`);
  }

  getConvenio(id: number): Observable<any> {//obtiene un convenio
    return this.http.get<Convenio>(`${this.apiUrl}/sit/convenios/${id}/`);
  }


  postArchivo(archivo: FormData): Observable<any> {//crea un archivo
    return this.http.post(`${this.apiUrl}/sit/post_archivo/`, archivo);
  }

  putArchivo(archivo: FormData, id: number): Observable<any> {//edita un archivo
    return this.http.put(`${this.apiUrl}/sit/put_archivo/${id}/`, archivo);
  }

  postAsignacion(asignacion: AsignacionForm): Observable<any> {
    return this.http.post(`${this.apiUrl}/sit/asignaciones/`, asignacion);
  }

  putAsignacion(asignacion: AsignacionForm, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/sit/asignaciones/${id}/`, asignacion);
  }

  postAsignacionDireccion(asignacionDir: AsignacionDireccionForm): Observable<any> {
    return this.http.post(`${this.apiUrl}/sit/asignacion_direccion/`, asignacionDir);
  }

  putAsignacionDireccion(asignacionDir: AsignacionDireccionForm, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/sit/asignacion_direccion/${id}/`, asignacionDir);
  }

  postSeguimiento(seguimiento: SeguimientoForm): Observable<any> {
    return this.http.post(`${this.apiUrl}/sit/seguimientos/`, seguimiento);
  }

  putSeguimiento(seguimiento: SeguimientoForm, id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/sit/seguimientos/${id}/`, seguimiento);
  }

  //get seguimientos asignacion-direccion

  getAsignacionDireccion( id: number ): Observable<any> {
    return this.http.get<AsignacionDireccion[]>(`${this.apiUrl}/sit/asignacion_direccion/${id}/`);
  }

  postEstado(estado: EstadoForm): Observable<any> {
    return this.http.post(`${this.apiUrl}/sit/estados/`, estado);
  }

  getTiposEstado(): Observable<any> {
    return this.http.get<TipoEstado[]>(`${this.apiUrl}/sit/tipos_estado/`);
  }

  getDirecciones(): Observable<any> {
    return this.http.get<Direccion[]>(`${this.apiUrl}/sit/direcciones/`);
  }

  getDireccion(id: number): Observable<any> {
    return this.http.get<Direccion>(`${this.apiUrl}/sit/direcciones/${id}/`);
  }

  //**---------requests con filtro---------------**

  getDireccionesConvenio(id:number): Observable<any> {
    return this.http.get<AsignacionDireccion[]>(`${this.apiUrl}/sit/direcciones_convenio/?id_convenio=${id}`);
  }

  getAsignacionesConvenio(id:number): Observable<any> {
    return this.http.get<Asignacion[]>(`${this.apiUrl}/sit/asignaciones_convenio/?id_convenio=${id}`);
  }

  getSeguimientosAsignacion(id: number): Observable<any> {//devuelve los seguimientos de una asignaciondireccion
    return this.http.get<Seguimiento[]>(`${this.apiUrl}/sit/seguimientos_asignacion/?id_asignacion=${id}`);
  }

  getArchivosSeguimiento(id: number): Observable<any> {//devuelve los archivos de un seguimiento
    return this.http.get<Archivo[]>(`${this.apiUrl}/sit/archivos_seguimiento/?id_foranea=${id}`);
  }

  getEstadoActualConvenio(id: number): Observable<any> {//devuelve el estado actual de un convenio
    return this.http.get<Estado[]>(`${this.apiUrl}/sit/estado_actual_convenio/?id_convenio=${id}`);
  }

  getAsignacionesDeDireccion(id: number, pagina: number = 1): Observable<any> {//devuelve el estado actual de un convenio
    return this.http.get<AsignacionDireccion[]>(`${this.apiUrl}/sit/asignacion_de_direccion/?id_direccion=${id}&page=${pagina}`);
  }

  getEstadosActual(pagina: number = 1): Observable<any> {//devuelve todos los estados actuales
    return this.http.get<Estado[]>(`${this.apiUrl}/sit/estados_actual/?page=${pagina}`);
  }

  getUser(id: number): Observable<any> {//devuelve el objeto con info de un usuario según su ID
    return this.http.get<Usuario>(`${this.apiUrl}/api/user/user-id/${id}/`);
  }

  //**----------------next id-----------------**
  getNextIdConvenio(): Observable<any> {//obtiene el siguiente id a agregar en convenios
    return this.http.get<any>(`${this.apiUrl}/sit/next_id_convenio/`)
  }

  getNextIdSeguimiento(): Observable<any> {//obtiene el siguiente id de seguimiento a agregar
    return this.http.get<any>(`${this.apiUrl}/sit/next_id_seguimiento/`)
  }

  getNextIdAsignacion(): Observable<any> {//obtiene el siguiente id de asignacion a agregar
    return this.http.get<any>(`${this.apiUrl}/sit/next_id_asignacion/`)
  }

  getNextIdAsignacionDireccion(): Observable<any> {//obtiene el siguiente id de asignacion direccion a agregar
    return this.http.get<any>(`${this.apiUrl}/sit/next_id_asignacion_direccion/`)
  }

  //**---------------- email -----------------**

  getEmails(getEmailsForm: GetEmailsForm): Observable<any> {//devuelve los emails de los grupos y direccion solicitados en form
    return this.http.post(`${this.apiUrl}/get-emails/`, getEmailsForm);
  }

  sendCustomEmail(customeEmailForm: CustomEmailForm): Observable<any> {//envía un correo electronico según el objeto
    return this.http.post(`${this.apiUrl}/send_custom_email/`, customeEmailForm);
  }*/

    descargarConsolidado(userId: number, folio_id: any) {
      const url = `${this.apiUrl}/ocret/generar-consolidado-pdf/${userId}/${folio_id}/`;
      // console.log('Descargando consolidado desde:', url);
      window.open(url, '_blank');  // Abre el consolidado en una nueva pestaña
  }

  createCesionDetail(data: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/cesion_details/`;
    //console.log('Creando detalle de cesión en:', url);
    return this.http.post(url, data);
  }

  getCesionDetailByFolio(folioId: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/cesion_details/?folio=${folioId}`;
    //console.log('Obteniendo detalles de cesión desde:', url);
    return this.http.get(url);
  }

  createProrrogaDetail(data: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/prorroga_details/`;
    //console.log('Creando detalle de prorroga en:', url);
    return this.http.post(url, data);
  }

  getProrrogaDetailByFolio(folioId: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/prorroga_details/?folio=${folioId}`;
    //console.log('Obteniendo detalles de prorroga desde:', url);
    return this.http.get(url);
  }

  createSucesionDetail(data: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/sucesion_details/`;
    //console.log('Creando detalle de sucesion en:', url);
    return this.http.post(url, data);
  }

  getSucesionDetailByFolio(folioId: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/sucesion_details/?folio=${folioId}`;
    //console.log('Obteniendo detalles de sucesion desde:', url);
    return this.http.get(url);
  }

  createHeredero(data: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/herederos/`;
    //console.log('Creando detalle de heredero en:', url);
    return this.http.post(url, data);
  }

  getSucesionHerederoByFolio(folioId: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/herederos/?folio=${folioId}`;
    //console.log('Obteniendo detalles de heredero desde:', url);
    return this.http.get(url);
  }

  postFolioTipoTramite(data: any): Observable<any> {
    const url = `${this.apiUrl}/ocret/folio_tipo_tramite/`;
    //console.log('Creando tipo de trámite en:', url);
    return this.http.post(url, data);
}

  getFolioTipoTramite(folioId: any): Observable<any> {
  const url = `${this.apiUrl}/ocret/folio_tipo_tramite/?folio=${folioId}`;
  //console.log('Obteniendo detalles de cesión desde:', url);
  return this.http.get(url);
}

getTipoTramiteAllFolios(tipoTramite?: string): Observable<any> {
  let url = `${this.apiUrl}/ocret/folio_tipo_tramite_lista/`;
  if (tipoTramite) {
    url += `?tipo_tramite=${tipoTramite}`;
  }
  return this.http.get(url).pipe(
    catchError((error) => {
      if (error.status === 404) {
        // Return an empty array with a custom message when no results are found
        return of({ message: 'No results found for the selected filter.' });
      }
      return of([]);  // Return empty array for other errors
    })
  );
}

// getSolicitudesAsignadasExtended(id_usuario: number, tipo_tramite?: string): Observable<any> {
//   let params = new HttpParams().set('u', id_usuario.toString());

//   if (tipo_tramite) {
//     params = params.set('tipo_tramite', tipo_tramite);
//   }

//   return this.http.get<Folio[]>(`${this.apiUrl}/ocret/solicitudes-asignadas-extendido/`, { params });
// }


getSolicitudesAsignadasExtended(
  userId: number,
  folioType?: string,
  searchQuery?: string,
  page: number = 1,
  pageSize: number = 10,
  statusSolicitud: number = 1,
): Observable<any> {
  let params = new HttpParams()
    .set('u', userId.toString())
    .set('page', page.toString())
    .set('page_size', pageSize.toString());

  if (folioType) {
    params = params.set('tipo_tramite', folioType);
  }
  if (searchQuery) {
    params = params.set('search_query', searchQuery);
  }

  if(statusSolicitud){
    params = params.set('statusSolicitud', statusSolicitud);
  }

  return this.http.get(`${this.apiUrl}/ocret/solicitudes-asignadas-extendido/`, { params });
  }

  getSolicitudesAsignadasExtendedEnProceso(
    userId: number,
    folioType?: string,
    searchQuery?: string,
    page: number = 1,
    pageSize: number = 10,
    statusSolicitud: number = 1,
  ): Observable<any> {
    let params = new HttpParams()
      .set('u', userId.toString())
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (folioType) {
      params = params.set('tipo_tramite', folioType);
    }
    if (searchQuery) {
      params = params.set('search_query', searchQuery);
    }

    if(statusSolicitud){
      params = params.set('statusSolicitud', statusSolicitud);
    }

    return this.http.get(`${this.apiUrl}/ocret/solicitudes-asignadas-extendido-proceso/`, { params });
  }

  getSolicitudesReporteria(
    userId: number,
    folioType?: string,
    fechaInicio?: string,
    fechaFin?: string,
    searchQuery?: string,
    page: number = 1,
    pageSize: number = 10,
    statusSolicitud: number = 1,
  ): Observable<any> {
    let params = new HttpParams()
      .set('u', userId.toString())
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (folioType) {
      params = params.set('tipo_tramite', folioType);
    }
    if (searchQuery) {
      params = params.set('search_query', searchQuery);
    }

    if(statusSolicitud){
      params = params.set('statusSolicitud', statusSolicitud);
    }

    if (fechaInicio) {
      params = params.set('fecha_inicio', fechaInicio);
    }

    if (fechaFin) {
      params = params.set('fecha_fin', fechaFin);
    }

    return this.http.get(`${this.apiUrl}/ocret/solicitudes-asignadas-reporteria/`, { params });
  }


}



