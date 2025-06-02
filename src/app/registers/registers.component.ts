import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { switchMap } from 'rxjs/internal/operators/switchMap';
import { Department, Municipality } from '../models/departments';
import { AuthService } from '../services/auth.service';
import { MatchPasswordService } from '../services/match-password.service';
import { RequestService } from '../services/request.service';
import { UserService } from '../services/user.service';


export function validateDPIAndNit(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const dpi = control.get('dpi')?.value;
    const nit = control.get('nit')?.value;
    const residenceCountry = control.get('residenceCountry')?.value;
    const nationality = control.get('nationality')?.value;
    const passport = control.get('passport')?.value;

    if (dpi) {
      if (nit) {
        return null;
      } else if (residenceCountry === 'Guatemala') {
        return { nitRequired: true };
      } else {
        return null;
      }
    } else if (passport) {
      if (nationality === 'Guatemala') {
        return { residenceCountryInvalid: true };
      } else {
        return null;
      }
    } else {
      return { passportRequired: true };
    }

  };
}

export function validatePassportAndNit(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nationality = control.get('nationality')?.value;
    const passport = control.get('passport')?.value;
    const nit = control.get('nit')?.value;

    if (passport) {
      if (nationality === 'Guatemala') {
        return { nationalityInvalid: true };
      }
    }

    if (!passport && nit) {
      return { passportRequired: true }; // NIT no debe estar presente sin Pasaporte
    }

    return null;
  };
}

export function nitNotRequiredIfForeignOrNotInGuatemala(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nationality = control.get('nationality')?.value;
    const residenceCountry = control.get('residenceCountry')?.value;
    const nit = control.get('nit')?.value;
    const passport = control.get('passport')?.value;

    // Si el usuario usa pasaporte, el pasaporte es requerido y el NIT es opcional
    if (passport && !passport.trim()) {
      return { passportRequired: true };
    }

    // Si la nacionalidad o el país de residencia no son Guatemala, el NIT es opcional
    if (nationality !== 'Guatemala' || residenceCountry !== 'Guatemala') {
      return null;
    }

    // Si la nacionalidad y el país de residencia son Guatemala, el NIT es requerido
    if (nationality === 'Guatemala' && residenceCountry === 'Guatemala' && !nit) {
      return { nitRequired: true };
    }

    return null; // Es válido si todas las condiciones se cumplen correctamente
  };
}

export function passportRequiredIfForeignCompany(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nationality = control.get('lr_nationality')?.value;
    const passport = control.get('lr_passport')?.value;

    if (nationality !== 'Guatemala' && !passport) {
      return { passportRequired: true };
    }

    return null;
  };
}

export function nitNotRequiredIfForeignOrNotInGuatemalaCompany(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nationality = control.get('lr_nationality')?.value;
    const residenceCountry = control.get('lr_residenceCountry')?.value;
    const nit = control.get('lr_nit')?.value;
    const passport = control.get('lr_passport')?.value;

    // Si el representante legal usa pasaporte, no se requiere NIT
    if (passport) {
      return null;
    }

    // Si la nacionalidad o el país de residencia del representante legal no son Guatemala, no se requiere NIT
    if (nationality !== 'Guatemala' || residenceCountry !== 'Guatemala') {
      return null;
    }

    // Si la nacionalidad es Guatemala y el país de residencia es Guatemala, pero no hay NIT
    if (!nit) {
      return { nitRequired: true };
    }

    return null; // Es válido si todas las condiciones se cumplen correctamente
  };
}

export function cuiOrPassportRequired(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const dpi = control.get('lr_dpi')?.value;
    const passport = control.get('lr_passport')?.value;

    if (!dpi && !passport) {
      return { cuiOrPassportRequired: true };
    }

    return null;
  };
}

@Component({
  selector: 'app-registers',
  templateUrl: './registers.component.html',
  styleUrls: ['./registers.component.css']
})
export class RegistersComponent implements OnInit {
  formSubmitted = false;
  loading = false;
  form: FormGroup;
  contacto: FormGroup;
  individualUser: FormGroup;
  companyUser: FormGroup;
  siteUrl = location.protocol + '//' + location.host;
  diagramaRed?: File;
  documentos: { tipo: number, archivo: File }[] = [];
  files: File[] = [];
  departments: Department[] = [];
  municipalities: Municipality[] = [];
  lstMunicipalities: Municipality[] = [];
  countries: any[] = [];
  individualUserData: any = {};
  companyUserData: any = {};

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private requestService: RequestService,
    private userService: UserService,
    private matchPassword: MatchPasswordService,
    private authService: AuthService,
    private router: Router
  ) {

    this.individualUser = this.fb.group({
      names: ['', Validators.required],
      lastnames: ['', Validators.required],
      dpi: [''],
      dpiConfirmation: ['', [this.matchFields('dpi')]],
      nationality: ['Guatemala', Validators.required],
      residenceCountry: ['Guatemala', Validators.required],
      passport: [''],
      passportConfirmation: ['', [this.matchFields('passport')]],
      nit: [''],
      nitConfirmation: ['', [this.matchFields('nit')]],
      email: ['', [Validators.required, Validators.email]],
      emailConfirmation: ['', [Validators.required, Validators.email, this.matchFields('email')]],
      phoneNumber: ['', [Validators.required]],
      // password: ['', [Validators.required, Validators.minLength(6)]],
      // confirmPassword: ['', [Validators.required, Validators.minLength(6), this.matchFields('password')]],
      document_type: ['1', Validators.required],
    }, {
      validators: [validateDPIAndNit(), nitNotRequiredIfForeignOrNotInGuatemala()]
    });

    this.companyUser = this.fb.group({
      company_name: ['', Validators.required],
      commercial_name: ['', Validators.required],
      company_nit: ['', Validators.required],
      company_nit_confirmation: ['', [this.matchFields('company_nit')]],
      lr_names: ['', Validators.required],
      lr_lastnames: ['', Validators.required],
      lr_nationality: ['', Validators.required],
      lr_residenceCountry: ['', Validators.required],
      lr_dpi: [''],
      lr_dpi_confirmation: ['', [this.matchFields('lr_dpi')]],
      lr_passport: [''],
      lr_passport_confirmation: ['', [this.matchFields('lr_passport')]],
      lr_nit: [''],
      lr_nit_confirmation: ['', [this.matchFields('lr_nit')]],
      company_email: ['', [Validators.required, Validators.email]],
      company_email_confirmation: ['', [Validators.required, Validators.email, this.matchFields('company_email')]],
      phoneNumber: ['', [Validators.required]],
      // password: ['', [Validators.required, Validators.minLength(6)]],
      // confirmPassword: ['', [Validators.required, Validators.minLength(6), this.matchFields('password')]],
      document_type: ['1', Validators.required],
    }, {
      validators: [validatePassportAndNit(), nitNotRequiredIfForeignOrNotInGuatemala(), cuiOrPassportRequired()]
    });

    this.form = this.fb.group({
      persona: ['', Validators.required],
      individualUser: this.individualUser,
      companyUser: this.companyUser,
    });

    this.setTypeDocument({ target: { value: this.individualUser.value.document_type } });
    this.setTypeDocument({ target: { value: this.companyUser.value.document_type } });

    this.contacto = fb.group({
      nombre_encargado: ['', Validators.required],
      puesto_encargado: ['', Validators.required],
      email: ['', Validators.required],
      telefono_fijo: ['', Validators.required],
      telefono_movil: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.getCoutryList();

    this.requestService.getDepartments()
      .subscribe({
        next: (response: Department[]) => this.departments = response,
        error: (error) => console.log(error)
      });

    this.requestService.getMunicipalities()
      .subscribe({
        next: (response: Municipality[]) => this.municipalities = response,
        error: (error) => console.log(error)
      });
  }

  getCoutryList() {
    this.requestService.getCountries().subscribe(data => {
      this.countries = data;
    });
    console.log(`this.countries`, this.countries);
  }

  setTypePerson(event: any): void {
    const persona = event.target.value;
    if (persona === '1') {
      this.populateIndividualUserFields();
    } else if (persona === '2') {
      this.populateCompanyUserFields();
    }
  }

  setTypeDocument(event: any): void {
    const documentType = event.target.value;
    if (this.form.value.persona === '1') {
      console.log(`selected dpi`);
      this.populateIndividualUserDocumentFields(documentType);
    } else if (this.form.value.persona === '2') {
      console.log(`selected company`);
      this.populateCompanyUserDocumentFields(documentType);
    }
  }

  populateIndividualUserFields(): void {
    // Rellenar los campos de usuario individual con datos predeterminados o vacíos
    this.individualUser.reset({
      names: '',
      lastnames: '',
      dpi: '',
      dpiConfirmation: '',
      nationality: 'Guatemala',
      residenceCountry: 'Guatemala',
      passport: '',
      passportConfirmation: '',
      nit: '',
      nitConfirmation: '',
      email: '',
      emailConfirmation: '',
      phoneNumber: '',
      // password: '',
      // confirmPassword: ''
    });
  }

  populateCompanyUserFields(): void {    
    this.companyUser.reset({
      company_name: '',
      commercial_name: '',
      company_nit: '',
      company_nit_confirmation: '',
      lr_names: '',
      lr_lastnames: '',
      lr_nationality: 'Guatemala',
      lr_residenceCountry: 'Guatemala',
      lr_dpi: '',
      lr_dpi_confirmation: '',
      lr_passport: '',
      lr_passport_confirmation: '',
      lr_nit: '',
      lr_nit_confirmation: '',
      company_email: '',
      company_email_confirmation: '',
      phoneNumber: '',
      // password: '',
      // confirmPassword: ''
    });
  }

  populateIndividualUserDocumentFields(documentType: string): void {
    if (documentType === '1') {
      // Rellenar los campos para DPI
      console.log(`selected individual dpi`);
      this.individualUser.patchValue({
        dpi: '',
        dpiConfirmation: '',
        passport: '',
        passportConfirmation: ''
      });
      this.individualUser.get('nationality')?.setValue('Guatemala');
      this.individualUser.get('nationality')?.disable();
    } else if (documentType === '2') {
      console.log(`selected individual passport`);
      // Rellenar los campos para Pasaporte
      this.individualUser.patchValue({
        dpi: '',
        dpiConfirmation: '',
        passport: '',
        passportConfirmation: ''
      });
      this.individualUser.get('nationality')?.enable();
    }
  }

  populateCompanyUserDocumentFields(documentType: string): void {
    if (documentType === '1') {
      // Rellenar los campos para DPI
      console.log(`selected company dpi`);
      this.companyUser.patchValue({
        lr_dpi: '',
        lr_dpi_confirmation: '',
        lr_passport: '',
        lr_passport_confirmation: ''
      });
      this.companyUser.get('lr_nationality')?.setValue('Guatemala');
      this.companyUser.get('lr_nationality')?.disable();
    } else if (documentType === '2') {
      console.log(`selected company passport`);
      // Rellenar los campos para Pasaporte
      this.companyUser.patchValue({
        lr_dpi: '',
        lr_dpi_confirmation: '',
        lr_passport: '',
        lr_passport_confirmation: ''
      });
      this.companyUser.get('lr_nationality')?.enable();
    }
  }
  
  matchFields(controlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const formGroup = control as FormGroup;
      const control1 = formGroup.get(controlName);
      if (!control1) {
        return null;
      }

      const otherControl = formGroup.get(control1.value) as FormControl;
      console.log(otherControl);
      if (!otherControl || control1.value !== otherControl.value) {
        return { mismatch: true };
      }

      return null;
    };
  }

  //si puo rimuovere
  checkFormValidity() {
    const controls = this.form.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        console.log(`Control ${name} is invalid`);
      } else {
        console.log(`Control ${name} is valid`);
      }
    }
    console.log(this.form);
  }

  checkIndividualUserValidity() {
    const controls = this.individualUser.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        console.log(`Control ${name} in individualUser is invalid`);
      } else {
        console.log(`Control ${name} in individualUser is valid`);
      }
    }
    console.log(this.individualUser);
  }

  checkCompanyUserValidity() {
    const controls = this.companyUser.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        console.log(`Control ${name} in companyUser is invalid`);
      } else {
        console.log(`Control ${name} in companyUser is valid`);
      }
    }
    console.log(this.companyUser);
  }
  //si puo rimuovere ends

  isFormValid(): boolean {
    if (this.form.value.persona === '1') {
      return this.individualUser.valid;
    } else if (this.form.value.persona === '2') {
      return this.companyUser.valid;
    }
    return false;
  }

  sendData(userData: any): void {
    this.authService.sign_up(userData).pipe(
      switchMap(userResponse => {

        console.log('User created:', userResponse);
        const userId = userResponse.id;

        if (this.form.value.persona === '1') {
          const externalUserType1Data = this.extractExternalUserType1Data(this.individualUserData, userId);
          return this.userService.postExternalUsertype1(externalUserType1Data).pipe(
            switchMap(response => {
              console.log(response);
              return this.userService.postUserProfile(externalUserType1Data).pipe(
                switchMap(response => {
                  console.log(response);
                  return this.userService.postAccountType(externalUserType1Data);
                })
              )
            }))


        } else if (this.form.value.persona === '2') {
          const externalUserType2Data = this.extractExternalUserType2Data(this.companyUserData, userId);
          return this.userService.postExternalUsertype2(externalUserType2Data).pipe(
            switchMap(response => {
              console.log(response);
              return this.userService.postUserProfile(externalUserType2Data).pipe(
                switchMap(response => {
                  console.log(response);
                  return this.userService.postAccountType(externalUserType2Data);
                })
              )
            }))

        } else {
          throw new Error('Invalid user type');
        }
      }))
      .subscribe({
        next: finalResponse => {
          this.loading = false;
          window.alert(`Usuario registrado exitosamente.`);
          this.router.navigate(['/inicio']);
        },
        error: error => {
          this.loading = false;
          window.alert('Ocurrió un error al registrar el usuario');
          console.log(error);
        }
      });
  }

  submitRequire(): void {
    if (this.isFormValid()) {
      this.loading = true;
      this.buildUserData();
      if (this.form.value.persona === '1') {
        this.sendData(this.individualUserData);
      } else if (this.form.value.persona === '2') {
        this.sendData(this.companyUserData);
      }

    } else {
      console.log('Form not valid');
    }
  }

  buildUserData(): void {
    const userType = this.form.get('persona')?.value;

    if (userType === '1') {
      this.individualUserData = {
        first_name: this.individualUser.get('names')?.value,
        last_name: this.individualUser.get('lastnames')?.value,
        document_type: this.individualUser.get('document_type')?.value,
        dpi: this.individualUser.get('dpi')?.value || null,
        passport_number: this.individualUser.get('passport')?.value || null,
        passport: this.individualUser.get('passport')?.value || null,
        nationality: this.individualUser.get('nationality')?.value,
        residenceCountry: this.individualUser.get('residenceCountry')?.value,
        nit_number: this.individualUser.get('nit')?.value || null,
        nit: this.individualUser.get('nit')?.value || null,
        email: this.individualUser.get('email')?.value,
        phone_number: this.individualUser.get('phoneNumber')?.value,
        password: 'Guatemala2024',
        user_type: userType,
        groups: [10],
        is_active: false
      };
      console.log('Individual user data:', this.individualUserData);

    } else if (userType === '2') {
      this.companyUserData = {
        primer_nombre_representante: this.companyUser.get('lr_names')?.value,
        primer_apellido_representante: this.companyUser.get('lr_lastnames')?.value,
        document_type: this.companyUser.get('document_type')?.value,
        dpi: this.companyUser.get('lr_dpi')?.value || null,
        nit_representante: this.companyUser.get('lr_nit')?.value || null,
        pasaporte_representante: this.companyUser.get('lr_passport')?.value || null,
        passport: this.companyUser.get('lr_passport')?.value || null,
        nacionalidad_representante: this.companyUser.get('lr_nationality')?.value,
        pais_residencia_representante: this.companyUser.get('lr_residenceCountry')?.value,
        nit_number: this.companyUser.get('company_nit')?.value,
        nit: this.companyUser.get('company_nit')?.value,
        correo_electronico_representante: this.companyUser.get('company_email')?.value,
        email: this.companyUser.get('company_email')?.value,
        numero_telefono_representante: this.companyUser.get('phoneNumber')?.value,
        password: 'Guatemala2024',
        company_name: this.companyUser.get('company_name')?.value,
        commercial_name: this.companyUser.get('commercial_name')?.value,
        company_nit: this.companyUser.get('company_nit')?.value,
        user_type: userType,
        groups: [10],
        is_active: false
      };
      console.log('Company user data:', this.companyUserData);

    }
  }

  postExternalUsertype1(userData: any): void {
    this.userService.postExternalUsertype1(userData).pipe(
      switchMap(response => {
        console.log(response);
        return this.userService.postUserProfile(userData).pipe(
          switchMap(response => {
            console.log(response);
            return this.userService.postAccountType(userData);
          })
        )

      })).subscribe({
        next: response => {
          console.log(response);
        },
        error: error => {
          console.error(`Error: ${error}`);
        }
      })
  }

  postExternalUsertype2(userData: any): void {
    this.userService.postExternalUsertype1(userData).pipe(
      switchMap(response => {
        console.log(response);
        return this.userService.postUserProfile(userData).pipe(
          switchMap(response => {
            console.log(response);
            return this.userService.postAccountType(userData);
          })
        )

      })).subscribe({
        next: response => {
          console.log(response);
        },
        error: error => {
          console.error(`Error: ${error}`);
        }
      })
  }

  extractExternalUserType1Data(userData: any, userId: number): any {
    return {
      customUser: userId,
      customuser: userId,
      primer_nombre: userData.first_name,
      primer_apellido: userData.last_name,
      dpi: userData.dpi || null,
      pasaporte: userData.passport_number || null,
      nacionalidad: userData.nationality,
      pais_residencia: userData.residenceCountry,
      nit: userData.nit_number || null,
      numero_telefono: userData.phone_number,
      //fup
      tipo_cuenta: 'PI',
      status: 'P',
      user_id: userId,
      customUser_id: userId,
    };
  }

  extractExternalUserType2Data(userData: any, userId: number): any {
    return {
      customUser: userId,
      customuser: userId,
      nombre_sociedad: userData.company_name,
      nombre_comercial: userData.commercial_name,
      nit_sociedad: userData.company_nit,
      primer_nombre_representante: userData.primer_nombre_representante,
      primer_apellido_representante: userData.primer_apellido_representante,
      nacionalidad_representante: userData.nacionalidad_representante,
      pais_residencia_representante: userData.pais_residencia_representante,
      dpi_representante: userData.lr_dpi || null,
      pasaporte_representante: userData.pasaporte_representante || null,
      nit_representante: userData.nit_representante || null,
      correo_electronico_representante: userData.correo_electronico_representante,
      email: userData.correo_electronico_representante,
      numero_telefono_representante: userData.numero_telefono_representante,
      representante_legal: true,
      //fup
      tipo_cuenta: 'PJ',
      status: 'P',
      user_id: userId,
      customUser_id: userId,
      primer_nombre: userData.company_name,
      primer_apellido: userData.commercial_name,
      nit: userData.company_nit,
      //fup
    };
  }


  upload(event: any, tipo: number) {
    console.log(event);

    let indice = this.documentos.findIndex(d => d.tipo == tipo)
    if (indice != -1) {
      this.documentos.splice(indice, 1);
    }

    let doc = { tipo: tipo, archivo: event.addedFiles[0] }
    this.documentos.push(doc);
    this.files.push(...event.addedFiles);
  }

  onRemove(event: any) {
    console.log(event);
    this.documentos.splice(this.files.indexOf(event), 1);
  }

  getTiposDoc(tipo: number): { tipo: number, archivo: File }[] {
    return this.documentos.filter(d => d.tipo == tipo)
  }

  removeRed(event: any) {
    this.diagramaRed = undefined;
  }

  submitSolicitud() {
    this.formSubmitted = true;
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
