import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  username!: string;
  password!: string;
  errorMessage: string = '';
  //recaptchaResolved: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['/inicio']);
    } else {
      // Mostrar el modal cuando el componente se inicializa
      //this.showMaintenanceModal();
    }
  }

  showMaintenanceModal() {
    const modalRef = this.modalService.open(MaintenanceModalContent, {
      backdrop: 'static',
      keyboard: false,
      centered: true,
      windowClass: 'maintenance-modal' // Clase personalizada para el modal
    });

    // Cerrar automáticamente después de 10 segundos
    setTimeout(() => {
      modalRef.close();
    }, 445000);
  }

  // Resto de tu código existente...
  onLogin() {
    //if (!this.recaptchaResolved) {
     //this.errorMessage = 'Por favor, completa el reCAPTCHA.';
     //return;
    

    this.authService.login(this.username, this.password).pipe(
      switchMap(() => this.authService.getCurrentUser()),
      catchError(error => {
        if (error.status === 401) {
          this.errorMessage = 'Usuario o contraseña incorrectos';
        } else {
          this.errorMessage = 'Ocurrió un error al intentar iniciar sesión. Por favor, inténtalo de nuevo.';
        }
        return throwError(() => error);
      })
    ).subscribe({
      next: (user) => {
        console.log('Usuario obtenido después del login:', user);
        this.authService.isLoggedIn = true;
        this.authService.getCurrentUser().subscribe({
          next: () => {
            this.router.navigate(['/inicio']);
          }
        });
      },
      error: () => this.errorMessage = 'Error final al manejar la autenticación.'
    });
  

//  handleCaptchaResolved(event: any) {
   // this.recaptchaResolved = true;
    //console.log('Captcha resuelto:', event);
  //}
}
}

// Componente para el contenido del modal
@Component({
  selector: 'app-maintenance-modal',
  template: `
<!--    <div class="modal-header">-->
<!--      <div class="icon-container">-->
<!--        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-alert-triangle">-->
<!--          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>-->
<!--          <line x1="12" y1="9" x2="12" y2="13"></line>-->
<!--          <line x1="12" y1="17" x2="12.01" y2="17"></line>-->
<!--        </svg>-->
<!--      </div>-->
<!--      <div class="header-modal">-->
<!--      <h4 class="modal-title">Aviso Importante</h4>-->
<!--      <button type="button" class="close" aria-label="Close" (click)="activeModal.dismiss('Cross click')">-->
<!--        <span aria-hidden="true">&times;</span>-->
<!--      </button>-->
<!--      </div>-->
<!--    </div>-->
<!--    <div class="modal-body">-->
<!--      <p class="maintenance-text">El sistema estuvo fuera de servicio por <strong>mantenimiento programado</strong> durante los días <strong>13 al 15 de Mayo</strong>.</p>-->
<!--      <div class="maintenance-details">-->
<!--        <p><i class="fas fa-check-circle"></i> Actualizaciones de seguridad implementadas</p>-->
<!--        <p><i class="fas fa-check-circle"></i> Mejoras en el rendimiento del sistema</p>-->
<!--      </div>-->
<!--      <p class="thank-you-text">Agradecemos su comprensión y paciencia.</p>-->
<!--    </div>-->
<!--    <div class="modal-footer">-->
<!--      <button type="button" class="btn btn-understood" (click)="activeModal.close('Close click')">-->
<!--        <i class="fas fa-thumbs-up"></i> Entendido-->
<!--      </button>-->
<!--    </div>-->
  `,
  styles: [`
    /* Los estilos se moverán al archivo CSS principal para mejor organización */
  `]
})
export class MaintenanceModalContent {
  constructor(public activeModal: NgbActiveModal) {}
}
