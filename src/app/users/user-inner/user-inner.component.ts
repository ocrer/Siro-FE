import { ChangeDetectorRef, Component, ElementRef, EventEmitter, HostBinding, Input, Output, ViewChild } from '@angular/core';
import { NgbDateAdapter, NgbDateParserFormatter } from "@ng-bootstrap/ng-bootstrap";
import { BehaviorSubject, Observable } from "rxjs";
import { EmailService } from 'src/app/services/email.service';
import { UserService } from 'src/app/services/user.service';
import Swal from "sweetalert2";
import { CustomDateAdapter } from "../../../utils/CustomDateAdapter";
import { CustomDateParserFormatter } from "../../../utils/CustomDateParserFormatter";
import {
  defaultMessages, defaultUserInfos,
  messageFromClient,
  MessageModel, UserInfoModel
} from "../../interface/usuario/usuario";

@Component({
  selector: 'app-user-inner',
  templateUrl: './user-inner.component.html',
  styleUrls: ['./user-inner.component.scss'],
  providers: [
    {provide: NgbDateAdapter, useClass: CustomDateAdapter},
    {provide: NgbDateParserFormatter, useClass: CustomDateParserFormatter}
  ]
})
export class UserInnerComponent {
  private _solicitud: any = {};
  public documentUrls: any = {};
  @Output() solicitudActualizada = new EventEmitter<any>();

  @Input() set solicitud(value: any) {
    console.log("Nueva solicitud recibida en UserInnerComponent:", value);
    this._solicitud = value;
    this.generatePresignedUrls();
    this.cdr.detectChanges();
  }
  
  get solicitud(): any {
    return this._solicitud;
  }

  colegiadoInfo: any;

  @Input() isDrawer: boolean = false;
  @HostBinding('class') class = 'card-body';
  @HostBinding('id') id = this.isDrawer
    ? 'kt_drawer_chat_messenger_body'
    : 'kt_chat_messenger_body';
  @ViewChild('messageInput', { static: true })

  fromDate: any | null;
  messageInput!: ElementRef<HTMLTextAreaElement>;

  private messages$: BehaviorSubject<Array<MessageModel>> = new BehaviorSubject<
    Array<MessageModel>
  >(defaultMessages);
  messagesObs: Observable<Array<MessageModel>>;

  constructor(
    public formatter: NgbDateParserFormatter,
    private cdr: ChangeDetectorRef,
    private userService: UserService,
    private emailService: EmailService
    ) {
      const now = new Date();
      this.fromDate = {year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate()};
      this.messagesObs = this.messages$.asObservable();
      }

  
  submitMessage(): void {
    const text = this.messageInput.nativeElement.value;
    const newMessage: MessageModel = {
      user: 2,
      type: 'out',
      text,
      time: 'Just now',
    };
    this.addMessage(newMessage);
    // auto answer
    setTimeout(() => {
      this.addMessage(messageFromClient);
    }, 4000);
    // clear input
    this.messageInput.nativeElement.value = '';
  }

  addMessage(newMessage: MessageModel): void {
    const messages = [...this.messages$.value];
    messages.push(newMessage);
    this.messages$.next(messages);
  }

  getUser(user: number): UserInfoModel {
    return defaultUserInfos[user];
  }

  getMessageCssClass(message: MessageModel): string {
    return `p-5 rounded text-gray-900 fw-bold mw-lg-400px bg-light-${
      message.type === 'in' ? 'info' : 'primary'
    } text-${message.type === 'in' ? 'start' : 'end'}`;
  }

  ngOnInit(): void {
    console.log('llego', this.solicitud);
  }

  generatePresignedUrls(): void {
    const documentTypes = ['dpi_doc', 'rtu_doc', 'colegiado_doc', 'registro_doc']; 
    
    documentTypes.forEach(docType => {
      if (this.solicitud[`${docType}_file`]) {
        this.userService.generatePresignedUrl(this.solicitud[`${docType}_file`]).subscribe({
          next: (data) => {
            console.log(data)
            this.documentUrls[docType] = data.url;
          },
          error: (error) => console.error(`Error al obtener la URL firmada para ${docType}`, error),
        });
      }
    });

    this.cdr.detectChanges(); // Detecta cambios para asegurarse de que la UI se actualice
  }

  verArchivo(url: string): void {
    window.open(url, '_blank');
  }
  
  aprobarArchivo(customuserId: any, tipoDocumento: string): void {
    console.log(`Aprobando el archivo ${tipoDocumento} para el usuario ${customuserId}`);
    const formData = new FormData();
    formData.append('user_id', String(customuserId.customuser_id));
    formData.append('document_type', tipoDocumento);
    formData.append('valido', 'A');

    this.userService.putDocument(customuserId.customuser_id, tipoDocumento, formData).subscribe({
      next: (response) => {
        console.log(response.message);
        this.solicitud[`${tipoDocumento}_valido`] = 'A';
        this.cdr.detectChanges();
      },
      error: (error) => console.error(error)
    });
    this.solicitudActualizada.emit({ ...this.solicitud, [`${tipoDocumento}_valido`]: 'A' });
  }

  rechazarArchivo(customuserId: any, tipoDocumento: string): void {
    Swal.fire({
      title: 'Rechazar Documento',
      text: 'Si rechaza este documento se eliminará de la base de datos, ¿está seguro de continuar?',
      input: 'textarea',
      inputPlaceholder: 'Escribe tu justificación aquí...',
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const justificacion = result.value;
        
        this.userService.deleteDocument(customuserId.customuser_id, tipoDocumento).subscribe({
          next: (response) => {
            this.emailService.sendNotifEmail({
              subject: 'Documento Rechazado',
              emails: [customuserId.email], 
              mensaje: justificacion,
            }).subscribe({
              next: (emailResponse) => {
                console.log('Correo de justificación enviado exitosamente.');
                this.solicitud[`${tipoDocumento}_valido`] = 'R';
                this.cdr.detectChanges();
                this.solicitudActualizada.emit({ ...this.solicitud, [`${tipoDocumento}_valido`]: 'R' });
              },
              error: (emailError) => {
                console.error('Error al enviar el correo de justificación.', emailError);
              }
            });
          },
          error: (error) => console.error(error)
        });
      } else {
        console.log('El usuario canceló la operación de rechazo.');
      }
    });
}

  
  
  obtenerEstadoDocumento(estadoValido: string): string {
    switch(estadoValido) {
      case 'A': return 'Aprobado';
      case 'P': return 'Pendiente';
      case 'R': return 'Rechazado';
      default: return 'Rechazado';
    }
  }

  obtenerClaseEstadoDocumento(estadoValido: string): string {
    switch(estadoValido) {
      case 'A': return 'badge-light-success';
      case 'P': return 'badge-light-warning';
      case 'R': return 'badge-light-danger';
      default: return 'badge-light-danger';
    }
  }

  activarUsuariosSeleccionados(solicitud: any): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Seguro que quieres validar este usuario?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        const userData = { status: "A", customUser_id: solicitud.customuser_id, documento: "A" };
        this.userService.updateAccountType(Number(solicitud.customuser_id), userData).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${solicitud.customuser_id} ha sido validado.`, response);
            Swal.fire('Validado!', 'El usuario ha sido validado exitosamente.', 'success');
            // Enviar correo electrónico de notificación
            const emailData = {
              emails: [solicitud.email], // Asume que el correo electrónico está en el objeto de solicitud
              subject: "Usuario Validado",
              mensaje: "Tu cuenta ha sido validada exitosamente.",
              sistema: "MAGA"
            };
            this.limpiarDatosYActualizarLista();
            this.emailService.sendNotifEmail(emailData).subscribe({
              next: (emailResponse) => {
                console.log('Correo de notificación enviado.', emailResponse);
              },
              error: (emailError) => {
                console.error('Error al enviar el correo de notificación.', emailError);
              }
            });
          },
          error: (error) => {
            console.error(`Error al activar el usuario con ID ${solicitud.customuser_id}`, error);
            Swal.fire('Error!', 'Hubo un problema al validar el usuario.', 'error');
          }
        });
      }
    });
  }
  

  rechazarUsuariosSeleccionados(solicitud: any): void {
    Swal.fire({
      title: 'Rechazar Usuario',
      text: 'Al rechazar este usuario, se enviará un mensaje al usuario con la justificación de por qué fue rechazado. ¿Desea continuar?',
      input: 'textarea',
      inputPlaceholder: 'Por favor, escribe la justificación aquí...',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Rechazar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) {
          return 'Debes escribir una justificación!'; 
        }
        return null; 
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const justificacion = result.value;
        console.log('Justificación para el rechazo:', justificacion);
  
        const userData = { customUser_id: solicitud.customuser_id, documento: "R", justificacion: justificacion };
        
        this.userService.updateAccountType(Number(solicitud.customuser_id), userData).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${solicitud.customuser_id} ha sido validado.`, response);
            Swal.fire('Validado!', 'El usuario ha sido rechazado exitosamente.', 'success');
            // Enviar correo electrónico de notificación
            const emailData = {
              emails: [solicitud.email], // Asume que el correo electrónico está en el objeto de solicitud
              subject: "Usuario Rechazado",
              mensaje:  `Tu cuenta ha sido rechazada por el siguiente motivo: ${justificacion}`,
              sistema: "MAGA"
            };
            this.limpiarDatosYActualizarLista();
            this.emailService.sendNotifEmail(emailData).subscribe({
              next: (emailResponse) => {
                console.log('Correo de notificación enviado.', emailResponse);
              },
              error: (emailError) => {
                console.error('Error al enviar el correo de notificación.', emailError);
              }
            });
          },
          error: (error) => {
            console.error(`Error al activar el usuario con ID ${solicitud.customuser_id}`, error);
            Swal.fire('Error!', 'Hubo un problema al validar el usuario.', 'error');
          }
        });
      }
    });
  }
  
  debeDeshabilitarBoton(solicitud: any): boolean {
    if(!solicitud){
      return true;
    }
    if (solicitud?.dpi_doc_valido === null || solicitud?.dpi_doc_valido === 'P' ||
        solicitud?.rtu_doc_valido === null || solicitud?.rtu_doc_valido === 'P') {
      return true;
    }
  
    if (solicitud?.tipo_cuenta === 'PJ') {
      if (solicitud?.colegiado_doc_valido === null || solicitud?.colegiado_doc_valido === 'P' ||
          solicitud?.registro_valido === null || solicitud?.registro_valido === 'P') {
        return true;
      }
    }
    return false;
  }

  deshabilitarRechazo(solicitud: any): boolean {
    if(!solicitud){
      return true;
    }
    return false;
  }

  limpiarDatosYActualizarLista(): void {
    this.solicitud = {};
    this.documentUrls = {};
    this.solicitudActualizada.emit(null);
    this.cdr.detectChanges();
  }

  validarColegiado(numeroColegiado: string) {
    this.userService.getColegiado(numeroColegiado).subscribe({
      next: (data) => {
        if (data[0].estado === '1') {
          this.colegiadoInfo = data[0];
          this.mostrarPopupColegiado(data[0]);
        } else {
          this.colegiadoInfo = null;
          Swal.fire({
            icon: 'error',
            title: 'No válido',
            text: 'El número de colegiado no es válido o no está activo.'
          });
        }
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Hubo un problema al verificar el número de colegiado.'
        });
      }
    });
  }

  mostrarPopupColegiado(data: any) {
    Swal.fire({
      title: 'Información de Colegiado',
      html: `
        <strong>Nombre:</strong> ${data.nombre}<br>
        <strong>Fecha de Validez:</strong> ${data.fechavalidez}<br>
        <strong>Estado:</strong> ${data.estado === '1' ? 'Activo' : 'Inactivo'}
      `,
      icon: 'info'
    });
  }
}
