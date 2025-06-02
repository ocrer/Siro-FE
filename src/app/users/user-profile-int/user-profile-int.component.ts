import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, map, Subject, switchMap, takeUntil } from 'rxjs';
import { Department, Municipality } from 'src/app/models/departments';
import { AuthService } from 'src/app/services/auth.service';
import { RequestService } from 'src/app/services/request.service';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-user-profile-int',
  templateUrl: './user-profile-int.component.html',
  styleUrl: './user-profile-int.component.scss'
})
export class UserProfileIntComponent {
  
  isLoading: boolean = false;
  user: any;
  accountTypeData: any;
  internalUserData: any;
  userProfileData: any;
  userGroupsData: any;
  internalUserForm: FormGroup;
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
    

    this.internalUserForm = this.fb.group({
      email: ['', Validators.required],
      dpi: ['', Validators.required],
      passport: ['', Validators.required],
      nit: ['', Validators.required],

      primer_nombre: ['', Validators.required],
      segundo_nombre: ['', Validators.required],
      otros_nombres: ['', Validators.required],
      primer_apellido: ['', Validators.required],
      segundo_apellido: ['', Validators.required],
      apellido_casada: ['', Validators.required],
      // nacionalidad: ['', Validators.required],
      numero_telefono: ['', Validators.required],
      // pais_residencia: ['', Validators.required],
      grupos: [[], Validators.required],
    });
    
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.loadAllData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAllData(): void {
    this.isLoading = true;
    this.authService.getCurrentUser().pipe(
      switchMap(customUserData => {
        this.user = customUserData;
        console.log(this.user);
        return this.userService.getAccountTypeByCustomId(this.user.id);
      }),
      switchMap(accountTypeData => {
        this.accountTypeData = accountTypeData;
        console.log(this.accountTypeData);
        if (accountTypeData.tipo_cuenta === 'IN') {
          return this.userService.getInternalUser(this.user.id).pipe(
            switchMap(internalUserData => {
              this.internalUserData = internalUserData;
              console.log(this.internalUserData);
              return this.userService.getUserProfileById(this.internalUserData.id).pipe(
                switchMap(userProfileData => {
                  this.userProfileData = userProfileData;
                  console.log(this.userProfileData);
                  return this.userService.getUserGroupsById(this.internalUserData.id).pipe(
                    map(userGroupsData => {
                      // Asegúrate de que userGroupsData es un array
                      if (!Array.isArray(userGroupsData)) {
                        userGroupsData = [userGroupsData];
                      }
                      return { accountTypeData, internalUserData, userProfileData, userGroupsData };
                    })
                  );
                })
              );
            })
          );
        } else {
          throw new Error('Invalid account type');
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: ({ internalUserData, userProfileData, userGroupsData }) => {
        this.internalUserData = internalUserData;
        this.userProfileData = userProfileData;
        this.userGroupsData = userGroupsData;
        console.log(this.internalUserData);
        console.log(this.userProfileData);
        console.log(this.userGroupsData);
        this.loadServiceData();
        this.setForm();
        this.storeOriginalData();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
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

  setForm() {
    this.isLoading=true;
    this.internalUserForm.patchValue(this.user);
    this.internalUserForm.patchValue(this.internalUserData);
    this.internalUserForm.patchValue(this.userProfileData);
    
    this.internalUserForm.disable();
    this.isLoading=false;
  }

  storeOriginalData() {
    this.originalData = {
      
      internalUser: { ...this.internalUserForm.value }
    };
  }

  editSection(section: string) {
    console.log(`Editing section: ${section}`);
    this.editMode[section] = true;
    if (section === 'personalInfo' || section === 'documentInfo') {
      this.internalUserForm.enable();
    } else if (section === 'contactInfo' || section === 'birthInfo') {
      this.internalUserForm.enable();
    }
  }

  saveSection(section: string) {
    this.editMode[section] = false;
    this.internalUserForm.disable();

    const userId = this.user.id;
    const accountType = this.accountTypeData.tipo_cuenta;

    const customUserFields = {
      email: this.internalUserForm.value.email,
      dpi: this.internalUserForm.value.dpi,
      passport: this.internalUserForm.value.passport,
      nit: this.internalUserForm.value.nit
    };

    const internalUserFields = {
      primer_nombre: this.internalUserForm.value.primer_nombre,
      segundo_nombre: this.internalUserForm.value.segundo_nombre,
      otros_nombres: this.internalUserForm.value.otros_nombres,
      primer_apellido: this.internalUserForm.value.primer_apellido,
      segundo_apellido: this.internalUserForm.value.segundo_apellido,
      apellido_casada: this.internalUserForm.value.apellido_casada,
      // nacionalidad: this.internalUserForm.value.nacionalidad,
      numero_telefono: this.internalUserForm.value.numero_telefono,
      // pais_residencia: this.internalUserForm.value.pais_residencia,
      pasaporte: this.internalUserForm.value.pasaporte,
      nit: this.internalUserForm.value.nit,

      grupos: this.userGroupsData.map(group => group.group_name)
    };

    // Function to patch internal user data
    const patchExternalUserData = () => {
      if (accountType === 'PI') {
        this.userService.patchExternalUserType1(userId, internalUserFields).subscribe({
          next: (response) => {
            console.log('External user data updated successfully:', response);
          },
          error: (error) => {
            console.error('Error updating internal user data:', error);
          }
        });
      } else if (accountType === 'PJ') {
        this.userService.patchExternalUserType2(userId, internalUserFields).subscribe({
          next: (response) => {
            console.log('External user data updated successfully:', response);
          },
          error: (error) => {
            console.error('Error updating internal user data:', error);
          }
        });
      }
    };
    
    const customUserFieldsChanged = (
      this.internalUserForm.get('email')?.dirty ||
      this.internalUserForm.get('dpi')?.dirty ||
      this.internalUserForm.get('passport')?.dirty ||
      this.internalUserForm.get('nit')?.dirty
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
      this.internalUserForm.patchValue(this.originalData.user);
      this.internalUserForm.disable();
    } else if (section === 'contactInfo' || section === 'birthInfo') {
      this.internalUserForm.patchValue(this.originalData.internalUser);
      this.internalUserForm.disable();
    }
  }

  resetPassword(): void {
    const userId = this.user.id;
    const newPassword = this.internalUserForm.value.password;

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
    const newPassword = this.internalUserForm.value.password;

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
