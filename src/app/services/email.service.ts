import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NotifEmailForm, UserCreatedEmailForm } from '../interface/usuario/usuario';

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  sendEmail(direccion: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/send-email/`, { direccion: direccion });
  }

  sendjustificacion(data: { direccionNombre: string, mensaje: string }, direccion: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/send-email-just/${direccion}/`, data);
  }

  redirectTo(url: string): void {
    window.location.href = url;
  }

  sendNotifEmail(customEmailForm: NotifEmailForm): Observable<any> {//envía un correo electronico de notificación
    return this.http.post(`${this.apiUrl}/send_notif_email/`, customEmailForm);
  }

  sendUserCreatedEmail(customEmailForm: UserCreatedEmailForm): Observable<any> {//envía un correo electronico de usuario creado (usuario, contraseña)
    return this.http.post(`${this.apiUrl}/user_created_email/`, customEmailForm);
  }
}
