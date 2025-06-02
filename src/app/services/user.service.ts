import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ICreateAccount } from '../interface/usuario/create-account.helper';
import { CustomUser, ExternalUserType1, ExternalUserType2, User, UserProfile, UserResponse } from '../interface/usuario/usuario';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = environment.apiUrl;
  private dataSource = new BehaviorSubject<any[]>([]);
  currentData = this.dataSource.asObservable();


  constructor(private http: HttpClient) { }

  addUser(user: any) {
    return this.http.post<User>(`${this.baseUrl}/user/create-user/`, user);
  }

  documentUpload(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/user/documents/upload/`, formData);
  }

  documentUpload2(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/user/documents/uploadbeta/`, formData);
  }

  sendAccountCreationEmail(formData: any): Observable<any> {
    const csrfToken = this.getCSRFToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'X-CSRFToken': csrfToken, });

    return this.http.post(`${this.baseUrl}/user/send-account-creation-email/`, formData, { headers, withCredentials: true });
  }

  private getCSRFToken(): string {
    const csrfToken = document.cookie.split('; ')
      .find(row => row.startsWith('csrftoken='))
      ?.split('=')[1];
    return csrfToken || '';
  }


  formData = new BehaviorSubject<Partial<ICreateAccount>>({});

  get currentFormData() {
    return this.formData.asObservable();
  }

  updateFormData(part: Partial<ICreateAccount>): void {
    const currentData = this.formData.getValue();
    const updatedData = { ...currentData, ...part };
    this.formData.next(updatedData);
  }

  postFinalData(userData: any) {
    this.postUserProfile(userData);
  }

  postCustomUser(userData: any): Observable<any> {
    return this.http.post<CustomUser>(`${this.baseUrl}/user/register/`, userData);
  }
  verifyToken(token: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/verify-token/?token=${token}`);
  }

  postUserProfile(userData: any): Observable<UserProfile> {
    let params = new HttpParams();
    params = params.append('user', userData.user);
    return this.http.post<UserProfile>(`${this.baseUrl}/api/user/profile-data/`, userData);
  }

  patchUserProfileById(id: number, userData: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/user/profile-data/${id}/patch-by-user/`, userData);
  }

  updateUserProfile(userId: number, userData: any): Observable<any> {
    let url = `${this.baseUrl}api/user/profile-data/${userId}/update-by-user/`;
    return this.http.put(url, userData);
  }

  getUserProfileById(userid: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/api/user/profile-data/${userid}/get-user/`);
  }

  postInternalUser(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/user/internal-user/`, userData);
  }
  
  putInternalUser(id: number,userData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/user/internal-user/${id}/update-by-user/`, userData);
  }

  patchInternalUserById(id: number, userData: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/user/internal-user/${id}/patch-by-user/`, userData);
  }

  getInternalUser(userid: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/api/user/internal-user/${userid}/get-user/`);
  }

  getExternalUser1ByCustomId(userid: number): Observable<any> {
    return this.http.get<ExternalUserType1>(`${this.baseUrl}/api/user/external-user-type1/${userid}/get-user/`);
  }

  getExternalUser2ByCustomId(userid: number): Observable<any> {
    return this.http.get<ExternalUserType1>(`${this.baseUrl}/api/user/external-user-type2/${userid}/get-user/`);
  }

  getAccountTypeByCustomId(userid: number): Observable<any> {
    return this.http.get<ExternalUserType1>(`${this.baseUrl}/api/user/account-type/${userid}/get-user/`);
  }

  getUserGroupsById(id: number): Observable<any> {
    return this.http.get<CustomUser>(`${this.baseUrl}/api/user/user-groups/${id}/`);
  }

  getCustomUserById(id: number): Observable<any> {
    return this.http.get<CustomUser>(`${this.baseUrl}/api/user/custom-user/${id}/`);
  }

  updateCustomUser(id: number,userData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/user/update-custom/${id}/`, userData);
  }

  patchCustomUser(id: number, userData: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/user/patch-custom/${id}/`, userData);
  }

  postExternalUsertype1(userData: any): Observable<any> {
    return this.http.post<ExternalUserType1>(`${this.baseUrl}/api/user/external-user-type1/`, userData);
  }

  updateExternalUsertype1(customuser_ptr_id: number, userData: any): Observable<any> {
    return this.http.put<ExternalUserType1>(`${this.baseUrl}/api/user/external-user-type1/${customuser_ptr_id}/update-by-user/`, userData);
  }

  patchExternalUserType1(id: number, userData: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/user/external-user-type1/${id}/patch-by-user/`, userData);
  }

  postExternalUsertype2(userData: any): Observable<any> {
    return this.http.post<ExternalUserType2>(`${this.baseUrl}/api/user/external-user-type2/`, userData);
  }

  updateExternalUsertype2(customuser_ptr_id: number, userData: any): Observable<any> {
    return this.http.put<ExternalUserType2>(`${this.baseUrl}/api/user/external-user-type2/${customuser_ptr_id}/update-by-user/`, userData);
  }

  patchExternalUserType2(id: number, userData: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/user/external-user-type2/${id}/patch-by-user/`, userData);
  }

  postAccountType(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/user/account-type/`, userData);
  }

  // Direcciones
  getDireccionesUsuario(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/api/user/direcciones-user/`);
  }

  getDireccionUsuarioById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/api/user/direcciones-user/${id}/`);
  }

  createDireccionUsuario(direccionData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/user/direcciones-user/`, direccionData);
  }

  updateDireccionUsuario(id: number, direccionData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/user/direcciones-user/${id}/`, direccionData);
  }

  deleteDireccionUsuario(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/api/user/direcciones-user/${id}/`);
  }
// Direcciones end

  // Renglones
  getRenglones(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/api/user/renglones/`);
  }

  getRenglonById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/api/user/renglones/${id}/`);
  }

  createRenglon(renglonData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/user/renglones/`, renglonData);
  }

  updateRenglon(id: number, renglonData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/user/renglones/${id}/`, renglonData);
  }

  deleteRenglon(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/api/user/renglones/${id}/`);
  }
  // Renglones end

    // Departamentos
    getDepartamentosUser(): Observable<any[]> {
      return this.http.get<any[]>(`${this.baseUrl}/api/user/departamento-user/`);
    }
  
    getDepartamentoUserId(id: number): Observable<any> {
      return this.http.get<any>(`${this.baseUrl}/api/user/departamento-user/${id}/`);
    }
  
    createDepartamentoUser(departamentoData: any): Observable<any> {
      return this.http.post(`${this.baseUrl}/api/user/departamento-user/`, departamentoData);
    }
  
    updateDepartamentoUser(id: number, departamentoData: any): Observable<any> {
      return this.http.put(`${this.baseUrl}/api/user/departamento-user/${id}/`, departamentoData);
    }
  
    deleteDepartamentoUser(id: number): Observable<any> {
      return this.http.delete(`${this.baseUrl}/api/user/departamento-user/${id}/`);
    }
    // Departamentos end

    // usuarios internos

  getUsuariosInternos(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos/`, { params });
  }

  getUsuarioInterno(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos/${id}/`);
  }

  getUsuariosActivosInternos(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-activos/`, { params });
  }

  getUsuarioActivoInterno(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-activos/${id}/`);
  }

  getUsuariosInternosEliminados(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-eliminados/`, { params });
  }

  getUsuarioInternoEliminado(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-eliminados/${id}/`);
  }

  getUsuariosInternosPendientes(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-pendientes/`, { params });
  }

  getUsuarioInternoPendiente(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-pendientes/${id}/`);
  }

  getUsuariosInternosActivosYPendientes(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-a-p/`, { params });
  }

  getUsuarioInternoActivoYPendiente(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-a-p/${id}/`);
  }

  getUsuariosFiltrados(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/user/usuarios-internos-a-p/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosFiltradosIntEliminados(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-eliminados/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosIntEliminados(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-internos-eliminados/`, { params });
  }

  // usuarios internos end

  // usuarios ext 1
  getUsuariosExternos(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-a-p/`, { params });
  }

  getUsuarioExterno(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/external-user-type1/${id}/`);
  }

  getUsuariosExternosActivos(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-activos/`, { params });
  }

  getUsuarioExternoActivo(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-activos/${id}/`);
  }

  getUsuarioExternoEliminado(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-eliminados/${id}/`);
  }

  getUsuariosExternosEliminados(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-eliminados/`, { params });
  }

  getUsuariosExternosPendientes(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-pendientes/`, { params });
  }

  getUsuarioExternoPendiente(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-pendientes/${id}/`);
  }

  getUsuarioExternoActivoYPendiente(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-a-p/${id}/`);
  }  

  getUsuariosExternosActivosYPendientes(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-a-p/`, { params });
  }

  getUsuariosFiltradosExt(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/user/usuarios-externos-a-p/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosFiltradosExtEliminados(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get<UserResponse>(`${this.baseUrl}/user/usuarios-externos-eliminados/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosExtEliminados(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-eliminados/`, { params });
  } 

  // usuarios ext 1 end

   // usuarios ext 2
   getUsuariosExternosPJ(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-a-p/`, { params });
  }

  getUsuarioExternoPJ(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/external-user-type2/${id}/`);
  }

  getUsuariosActivosExternosPJ(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-activos/`, { params });
  }

  getUsuarioActivoExternoPJ(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-activos/${id}/`);
  }

  getUsuariosExternosEliminadosPJ(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-eliminados/`, { params });
  }

  getUsuarioExternoEliminadoPJ(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-eliminados/${id}/`);
  }

  getUsuariosExternosPendientesPJ(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-pendientes/`, { params });
  }

  getUsuarioExternoPendientePJ(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-pendientes/${id}/`);
  }

  getUsuariosExternosActivosYPendientesPJ(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-a-p/`, { params });
  }

  getUsuarioExternoActivoYPendientePJ(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-a-p/${id}/`);
  }

  getUsuariosFiltradosExtPJ(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/api/usuarios-externos-type2-a-p/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosFiltradosExtEliminadosPJ(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-eliminados/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosExtEliminadosPJ(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-type2-eliminados/`, { params });
  }

  // usuarios ext 2 end

  updateAccountType(id: number, userData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/user/account-type/${id}/update-by-custom-user/`, userData);
  }

  getAccountType(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/user/account-type/${id}/update-by-custom-user/`);
  }

  getAuthGroups(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/user/auth-groups/`);
  }

  getUsuariosFiltradosExtPendientes(filtroTexto: string, pagina: number): Observable<any> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/external-user-type1-pendientes/?search=${filtroTexto}&page=${pagina}`);
  }

  getUsuariosExternosP(page: number, pageSize: number = 10): Observable<UserResponse> {
    const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
    return this.http.get<UserResponse>(`${this.baseUrl}/api/user/external-user-type1-pendientes/`, { params });
  }

  generatePresignedUrl(documentPath: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/generate-presigned-url/${documentPath}/`);
  }

  componentDataTransfer(data: any[]) {
    this.dataSource.next(data);
  }

  updateOrCreateDocument(userId: any, documentType: any, formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/user/documents/update_or_create/`, formData);
  }

  putDocument(userId: any, documentType: any, formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/user/documents/edit/`, formData);
  }

  deleteDocument(userId: any, documentType: any): Observable<any> {
    return this.http.delete(`${this.baseUrl}/user/document/delete/${userId}/${documentType}/`);
  }

  getDepartamentosGT(): Observable<any>  {
    return this.http.get(`${this.baseUrl}/user/departamentos-gt/`);

  }

  getMunicipiosGT(): Observable<any>  {
    return this.http.get(`${this.baseUrl}/user/municipios-gt/`);
  }

  getMunicipiosDepartamento(departamento_id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/municipios-gt/?departamento_id=${departamento_id}`);
  }

  getZonasGT(): any {

    return this.http.get(`${this.baseUrl}/user/zonas-gt/`);
  }


  getUserDetailsByToken(token: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/user/user-details-by-token/${token}/`);
  }

  

  // getUsuariosFiltradosExtEliminados(filtroTexto: string, pagina: number): Observable<any> {
  //   return this.http.get<UserResponse>(`${this.baseUrl}/api/user/external-user-type1-eliminados/?search=${filtroTexto}&page=${pagina}`);
  // }

  // getUsuariosExtEliminados(page: number, pageSize: number = 10): Observable<UserResponse> {
  //   const params = new HttpParams().set('page', page.toString()).set('page_size', pageSize.toString());
  //   return this.http.get<UserResponse>(`${this.baseUrl}/api/user/usuarios-externos-eliminados/`, { params });
  // }

  getColegiado(numeroColegiado: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/colegiado/?colegiado=${numeroColegiado}`);
  }

}
