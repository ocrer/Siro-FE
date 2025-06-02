import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, map, Subject, switchMap, takeUntil } from 'rxjs';
import { Department, Municipality } from 'src/app/models/departments';
import { AuthService } from 'src/app/services/auth.service';
import { RequestService } from 'src/app/services/request.service';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-user-profile-ext',
  templateUrl: './user-profile-ext.component.html',
  styleUrl: './user-profile-ext.component.scss'
})
export class UserProfileExtComponent implements OnInit {
  isLoading: boolean = false;
  user: any;
  accountTypeData: any;
  externalUserData: any;
  userProfileData: any;
  externalUserForm: FormGroup;
  private destroy$ = new Subject<void>();
  private originalData: any = {};
  editMode: { [key: string]: boolean } = {
    personalInfo: false,
    contactInfo: false,
    birthInfo: false,
    documentInfo: false,
  };
  passwordFieldType: string = 'password';
  
  departments: Department[] = [];
  selectedMunicipalities: Municipality[] = [];
  municipalityList: Municipality[] = [];
  countryList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private requestService: RequestService,
    private authService: AuthService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) 
  { 
    

    this.externalUserForm = this.fb.group({
      // Common Fields
      email: ['', Validators.required],
      numero_telefono: ['', Validators.required],
      
      // PI Fields
      primer_nombre: [''],
      segundo_nombre: [''],
      otros_nombres: [''],
      primer_apellido: [''],
      segundo_apellido: [''],
      apellido_casada: [''],
      nacionalidad: [''],
      pais_residencia: [''],
      dpi: [''],
      nit: [''],
      pasaporte: [''],
    
      // PJ Fields
      nombre_sociedad: [''],
      nombre_comercial: [''],
      nit_sociedad: [''],
      primer_nombre_representante: [''],
      segundo_nombre_representante: [''],
      primer_apellido_representante: [''],
      segundo_apellido_representante: [''],
      nacionalidad_representante: [''],
      pais_residencia_representante: [''],
      numero_telefono_representante: [''],
      correo_electronico_representante: [''],
      dpi_representante: [''],
      nit_representante: [''],
      pasaporte_representante: [''],
    });    
    
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.loadAllData();
    this.isLoading = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // loadAllData(): void {
  //   this.isLoading = true;
  //   this.authService.getCurrentUser().pipe(
  //     switchMap(customUserData => {
  //       this.user = customUserData;
  //       console.log(this.user);
  //       return this.userService.getAccountTypeByCustomId(this.user.id);
  //     }),
  //     switchMap(accountTypeData => {
  //       this.accountTypeData = accountTypeData;
  //       console.log(this.accountTypeData);

  //       // Determinar si es usuario externo tipo 'PI' o 'PJ'
  //       if (accountTypeData.tipo_cuenta === 'PI') {
  //         return this.userService.getExternalUser1ByCustomId(this.user.id).pipe(
  //           switchMap(externalUserData => {
  //             this.externalUserData = externalUserData;
  //             console.log(this.externalUserData);
  //             return this.userService.getUserProfileById(this.externalUserData.customuser).pipe(
  //               map(userProfileData => {
  //                 return { accountTypeData, externalUserData, userProfileData };
  //               })
  //             );
  //           })
  //         );
  //       } else if (accountTypeData.tipo_cuenta === 'PJ') {
  //         return this.userService.getExternalUser2ByCustomId(this.user.id).pipe(
  //           switchMap(externalUserData => {
  //             this.externalUserData = externalUserData;
  //             console.log(this.externalUserData);
  //             return this.userService.getUserProfileById(this.externalUserData.customuser).pipe(
  //               map(userProfileData => {
  //                 return { accountTypeData, externalUserData, userProfileData };
  //               })
  //             );
  //           })
  //         );
  //       } else {
  //         throw new Error('Invalid account type');
  //       }
  //     }),
  //     takeUntil(this.destroy$)
  //   ).subscribe({
  //     next: ({ externalUserData, userProfileData }) => {
  //       this.externalUserData = externalUserData;
  //       this.userProfileData = userProfileData;
  //       console.log(this.externalUserData);
  //       console.log(this.userProfileData);
  //       this.loadServiceData();
  //       this.setForm();
  //       this.storeOriginalData();
  //       this.isLoading = false;
  //       this.cdr.detectChanges();
  //     },
  //     error: (error) => {
  //       console.error(error);
  //       this.isLoading = false;
  //       this.cdr.detectChanges();
  //     }
  //   });
  // }

  loadAllData(): void {
    console.log('loadAllData() method called');  // Start of method
    this.isLoading = true;

    this.authService.getCurrentUser().pipe(
      switchMap(customUserData => {
        // console.log('Current User Data:', customUserData);  // Log current user data
        this.user = customUserData;
        return this.userService.getAccountTypeByCustomId(this.user.id);
      }),
      switchMap(accountTypeData => {
        // console.log('Account Type Data:', accountTypeData);  // Log account type data
        this.accountTypeData = accountTypeData;

        if (accountTypeData.tipo_cuenta === 'PI') {
          // console.log('Account type is PI, fetching External User 1 Data...');
          return this.userService.getExternalUser1ByCustomId(this.user.id).pipe(
            switchMap(externalUserData => {
              // console.log('External User 1 Data:', externalUserData);  // Log external user data
              this.externalUserData = externalUserData;
              return this.userService.getUserProfileById(this.externalUserData.customuser).pipe(
                map(userProfileData => {
                  // console.log('User Profile Data:', userProfileData);  // Log user profile data
                  return { accountTypeData, externalUserData, userProfileData };
                })
              );
            })
          );
        } else if (accountTypeData.tipo_cuenta === 'PJ') {
          // console.log('Account type is PJ, fetching External User 2 Data...');
          return this.userService.getExternalUser2ByCustomId(this.user.id).pipe(
            switchMap(externalUserData => {
              // console.log('External User 2 Data:', externalUserData);  // Log external user data
              this.externalUserData = externalUserData;
              return this.userService.getUserProfileById(this.externalUserData.customuser).pipe(
                map(userProfileData => {
                  // console.log('User Profile Data:', userProfileData);  // Log user profile data
                  return { accountTypeData, externalUserData, userProfileData };
                })
              );
            })
          );
        } else {
          console.error('Invalid account type:', accountTypeData.tipo_cuenta);  // Log invalid account type
          throw new Error('Invalid account type');
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: ({ accountTypeData, externalUserData, userProfileData }) => {
        console.log('Subscription success:', { accountTypeData, externalUserData, userProfileData });  // Log final data
        this.accountTypeData = accountTypeData;
        this.externalUserData = externalUserData;
        this.userProfileData = userProfileData;
        this.setForm(); // Adjust form based on account type
        this.storeOriginalData();
        this.loadServiceData();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error in loadAllData():', error);  // Log error
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
}

  
  setForm() {
    this.isLoading = true;
  
    // Patch common fields
    this.externalUserForm.patchValue({
      email: this.user.email,
      numero_telefono: this.externalUserData.numero_telefono || this.externalUserData.numero_telefono_representante,
    });
  
    if (this.accountTypeData.tipo_cuenta === 'PI') {
      // Patch PI-specific fields
      this.externalUserForm.patchValue({
        primer_nombre: this.externalUserData.primer_nombre,
        segundo_nombre: this.externalUserData.segundo_nombre,
        otros_nombres: this.externalUserData.otros_nombres,
        primer_apellido: this.externalUserData.primer_apellido,
        segundo_apellido: this.externalUserData.segundo_apellido,
        apellido_casada: this.externalUserData.apellido_casada,
        nacionalidad: this.externalUserData.nacionalidad,
        pais_residencia: this.externalUserData.pais_residencia,
        dpi: this.externalUserData.dpi,
        nit: this.externalUserData.nit,
        pasaporte: this.externalUserData.pasaporte,
      });
    } else if (this.accountTypeData.tipo_cuenta === 'PJ') {
      // Patch PJ-specific fields
      this.externalUserForm.patchValue({
        nombre_sociedad: this.externalUserData.nombre_sociedad,
        nombre_comercial: this.externalUserData.nombre_comercial,
        nit_sociedad: this.externalUserData.nit_sociedad,
        primer_nombre_representante: this.externalUserData.primer_nombre_representante,
        segundo_nombre_representante: this.externalUserData.segundo_nombre_representante,
        primer_apellido_representante: this.externalUserData.primer_apellido_representante,
        segundo_apellido_representante: this.externalUserData.segundo_apellido_representante,
        nacionalidad_representante: this.externalUserData.nacionalidad_representante,
        pais_residencia_representante: this.externalUserData.pais_residencia_representante,
        numero_telefono_representante: this.externalUserData.numero_telefono_representante,
        correo_electronico_representante: this.externalUserData.correo_electronico_representante,
        dpi_representante: this.externalUserData.dpi_representante,
        nit_representante: this.externalUserData.nit_representante,
        pasaporte_representante: this.externalUserData.pasaporte_representante,
      });
    }
  
    this.externalUserForm.disable();
    this.isLoading = false;
  } 
  

  loadServiceData(){
    forkJoin({
      paises: this.requestService.getCountries(),
      
    }).subscribe({
      next: ({paises}) => {
        this.countryList = paises;
    },
    error: error => console.error("Error loading data", error)
    });
  }

  // setForm() {
  //   this.isLoading = true;
  //   // Patch the forms with the user, external user, and profile data
  //   this.externalUserForm.patchValue(this.user);
  //   this.externalUserForm.patchValue(this.externalUserData);
  //   this.externalUserForm.patchValue(this.userProfileData);

  //   this.externalUserForm.disable();
  //   this.isLoading = false;
  // }

  storeOriginalData() {
    this.originalData = {
      
      externalUser: { ...this.externalUserForm.value }
    };
  }

  editSection(section: string) {
    console.log(`Editing section: ${section}`);
    this.editMode[section] = true;
    if (section === 'personalInfo' || section === 'documentInfo') {
      this.externalUserForm.enable();
    } else if (section === 'contactInfo' || section === 'birthInfo') {
      this.externalUserForm.enable();
    }
  }

  saveSection(section: string) {
    this.editMode[section] = false;
    this.externalUserForm.disable();
  
    const userId = this.user.id;
    const accountType = this.accountTypeData.tipo_cuenta;
  
    let customUserFields = {
      email: this.externalUserForm.value.email,
      numero_telefono: this.externalUserForm.value.numero_telefono,
    };
  
    let externalUserFields;
  
    if (accountType === 'PI') {
      externalUserFields = {
        // Fields for PI
        primer_nombre: this.externalUserForm.value.primer_nombre,
        segundo_nombre: this.externalUserForm.value.segundo_nombre,
        otros_nombres: this.externalUserForm.value.otros_nombres,
        primer_apellido: this.externalUserForm.value.primer_apellido,
        segundo_apellido: this.externalUserForm.value.segundo_apellido,
        apellido_casada: this.externalUserForm.value.apellido_casada,
        nacionalidad: this.externalUserForm.value.nacionalidad,
        pais_residencia: this.externalUserForm.value.pais_residencia,
        dpi: this.externalUserForm.value.dpi,
        nit: this.externalUserForm.value.nit,
        pasaporte: this.externalUserForm.value.pasaporte,
      };
    } else if (accountType === 'PJ') {
      externalUserFields = {
        // Fields for PJ
        nombre_sociedad: this.externalUserForm.value.nombre_sociedad,
        nombre_comercial: this.externalUserForm.value.nombre_comercial,
        nit_sociedad: this.externalUserForm.value.nit_sociedad,
        primer_nombre_representante: this.externalUserForm.value.primer_nombre_representante,
        segundo_nombre_representante: this.externalUserForm.value.segundo_nombre_representante,
        primer_apellido_representante: this.externalUserForm.value.primer_apellido_representante,
        segundo_apellido_representante: this.externalUserForm.value.segundo_apellido_representante,
        nacionalidad_representante: this.externalUserForm.value.nacionalidad_representante,
        pais_residencia_representante: this.externalUserForm.value.pais_residencia_representante,
        numero_telefono_representante: this.externalUserForm.value.numero_telefono_representante,
        correo_electronico_representante: this.externalUserForm.value.correo_electronico_representante,
        dpi_representante: this.externalUserForm.value.dpi_representante,
        nit_representante: this.externalUserForm.value.nit_representante,
        pasaporte_representante: this.externalUserForm.value.pasaporte_representante,
      };
    }
  
    // Proceed with updating user data...
    // Function to patch external user data
    const patchExternalUserData = () => {
      if (accountType === 'PI') {
        this.userService.patchExternalUserType1(userId, externalUserFields).subscribe({
          next: (response) => {
            console.log('External user data updated successfully:', response);
          },
          error: (error) => {
            console.error('Error updating external user data:', error);
          }
        });
      } else if (accountType === 'PJ') {
        this.userService.patchExternalUserType2(userId, externalUserFields).subscribe({
          next: (response) => {
            console.log('External user data updated successfully:', response);
          },
          error: (error) => {
            console.error('Error updating external user data:', error);
          }
        });
      }
    };
    
    const customUserFieldsChanged = (
      this.externalUserForm.get('email')?.dirty ||
      this.externalUserForm.get('dpi')?.dirty ||
      this.externalUserForm.get('passport')?.dirty ||
      this.externalUserForm.get('nit')?.dirty
    );

    if (customUserFieldsChanged) {
      this.userService.patchCustomUser(userId, customUserFields).subscribe({
        next: (response) => {
          console.log('Custom user data updated successfully:', response);
          patchExternalUserData();
        },
        error: (error) => {
          console.error('Error updating custom user data:', error);
        }
      });
    } else {
      patchExternalUserData();
    }
  }

  cancelEdit(section: string) {
    console.log(`Cancelling edit for section: ${section}`);
    this.editMode[section] = false;
    if (section === 'personalInfo' || section === 'documentInfo') {
      this.externalUserForm.patchValue(this.originalData.user);
      this.externalUserForm.disable();
    } else if (section === 'contactInfo' || section === 'birthInfo') {
      this.externalUserForm.patchValue(this.originalData.externalUser);
      this.externalUserForm.disable();
    }
  }
  resetPassword(): void {
    const userId = this.user.id;
    const newPassword = this.externalUserForm.value.password;

    this.authService.resetPassword(userId, newPassword).subscribe({
      next: (response) => {
        console.log('Password reset successful:', response);
        alert('Password has been reset successfully.');
      },
      error: (error) => {
        console.error('Error resetting password:', error);
        alert('Error resetting password.');
      }
    });
  }

  togglePasswordVisibility(): void {
    this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
  }

  confirmResetPassword(): void {
    if (confirm('¿Está seguro que desea restablecer su contraseña?')) {
      this.passwordReset();
    }
  }

  passwordReset(): void {
    const userId = this.user.id;
    const newPassword = this.externalUserForm.value.password;

    this.authService.requestPasswordReset(this.user.email).subscribe({
      next: (response) => {
        console.log('Password reset successful:', response);
        alert('Su solicitud para restablecer su contraseña ha sido enviada. Por favor, revise su correo electrónico.');
      },
      error: (error) => {
        console.error('Error resetting password:', error);
        alert('Hubo un problema al enviar su solicitud para restablecer su contraseña.');
      }
    });
  }

  validateNITInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
  
    if (input) {
      // Get the current value, convert to uppercase, and remove any invalid characters except numbers and 'K'
      let value = input.value.toUpperCase().replace(/[^0-9K]/g, '');
  
      // Check if 'K' is anywhere other than the last position, or if there are multiple 'K's
      const kIndex = value.indexOf('K');
      if (kIndex !== -1 && kIndex !== value.length - 1) {
        // Remove 'K' if it's not at the end
        value = value.replace(/K/g, '');
      }
  
      // Ensure only one 'K' at the end
      if (value.indexOf('K') !== -1 && value.lastIndexOf('K') !== value.length - 1) {
        value = value.replace(/K/g, ''); // Remove all Ks if there are multiple or if K is in an invalid position
      }
  
      // Update the input value
      input.value = value;
      console.log(value);
    }
  }
  
}
