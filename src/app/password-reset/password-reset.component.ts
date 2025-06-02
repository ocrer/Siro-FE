import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subscription, first } from 'rxjs';
import { AuthService } from 'src/app/services/auth.service';
import { UserService } from 'src/app/services/user.service';
import Swal from 'sweetalert2';

enum ErrorStates {
  NotSubmitted,
  HasError,
  NoError,
}

@Component({
  selector: 'app-password-reset',
  templateUrl: './password-reset.component.html',
  styleUrl: './password-reset.component.css'
})
export class PasswordResetComponent implements OnInit {
  forgotPasswordForm!: FormGroup;
  errorState: ErrorStates = ErrorStates.NotSubmitted;
  errorStates = ErrorStates;
  isLoading$: Observable<boolean>;
  isLoading = false;

  private unsubscribe: Subscription[] = [];

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService,
    private userService: UserService
  ) {
    this.isLoading$ = this.authService.isLoading$;
  }

  ngOnInit(): void {
    this.initForm();
  }

  get f() {
    return this.forgotPasswordForm.controls;
  }

  initForm() {
    this.forgotPasswordForm = this.fb.group({
      email: ['', Validators.compose([Validators.required, Validators.email, Validators.minLength(3), Validators.maxLength(320)])],
    });
  }

  submit() {
    if (this.forgotPasswordForm.invalid) {
      return;
    }

    this.errorState = ErrorStates.NotSubmitted;
    const email = this.forgotPasswordForm.get('email')?.value;
    const forgotPasswordSubscr = this.authService
      .requestPasswordReset(email)
      .pipe(first())
      .subscribe({
        next: (result) => {
          this.errorState = ErrorStates.NoError;
          Swal.fire({
            title: 'Éxito',
            text: 'Solicitud de restablecimiento de contraseña enviada con éxito. Por favor, revise su correo electrónico.',
            icon: 'success',
            confirmButtonText: 'Aceptar'
          }).then(() => {
            this.forgotPasswordForm.reset(); // Limpiar el formulario
          });
        },
        error: (error) => {
          console.error('Error al solicitar el restablecimiento de contraseña:', error);
          this.errorState = ErrorStates.HasError;
          Swal.fire({
            title: 'Error',
            text: 'Error al solicitar el restablecimiento de contraseña. Por favor, intente de nuevo.',
            icon: 'error',
            confirmButtonText: 'Aceptar'
          });
        }
      });
    this.unsubscribe.push(forgotPasswordSubscr);
  }

  ngOnDestroy() {
    this.unsubscribe.forEach(sub => sub.unsubscribe());
  }
}
