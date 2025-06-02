import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',  
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent implements OnInit{
  forgotPasswordForm!: FormGroup;
  message: string = '';
  isLoading: boolean = false;
  token: string;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.token = this.route.snapshot.paramMap.get('token') || '';
    console.log('Token:', this.token);
    this.forgotPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validator: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    isLoading : true;
    this.token = this.route.snapshot.paramMap.get('token') || '';
    console.log('Token:', this.token);
    
    this.forgotPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validator: this.passwordMatchValidator });
    isLoading: false;
  }

  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')!.value;
    const confirmPassword = formGroup.get('confirmPassword')!.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  onResetPassword(): void {
    if (this.forgotPasswordForm.valid) {
      Swal.fire({
        title: 'Confirmar restablecimiento',
        text: '¿Está seguro de que desea restablecer su contraseña?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#052c65',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, restablecer',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.confirmResetPassword();
        }
      });
    } else {
      this.message = 'Por favor, complete el formulario correctamente.';
      Swal.fire({
        icon: 'error',
        title: 'Formulario incompleto',
        text: 'Por favor, complete el formulario correctamente.'
      });
    }
  }

  confirmResetPassword(): void {
    const newPassword = this.forgotPasswordForm.value.password;
    this.isLoading = true;
    this.authService.passwordReset(this.token, newPassword).subscribe({
      next: () => {
        this.message = 'Contraseña restablecida con éxito.';
        this.isLoading = false;
        Swal.fire({
          icon: 'success',
          title: 'Contraseña restablecida',
          text: this.message
          }).then(() => {
            // Redirect to login page after SweetAlert confirmation
            this.router.navigate(['/login']);
          });
      },
      error: () => {
        this.message = 'Ha ocurrido un error. Por favor, intente de nuevo.';
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: this.message
        });
      }
    });
  }

}
