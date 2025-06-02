import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatStepper } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EMPTY, Observable, forkJoin, map, switchMap } from 'rxjs';
import { FileUploadComponent } from 'src/app/components/file-upload/file-upload.component';
import { FolioForm } from 'src/app/models/db-models/DB-models.model';
import { Department, EthnicGroup, Municipality, Rate, ReferencePerson } from 'src/app/models/departments';
import { ModalConfirmar, ModalEliminar, ModalSimple } from 'src/app/models/swal.config';
import { AuthService } from 'src/app/services/auth.service';
import { FileUploadService } from 'src/app/services/file-upload.service';
import { RequestService } from 'src/app/services/request.service';
import { UserService } from 'src/app/services/user.service';
import { LimitRental } from '../../models/fines.model';
import { Solicitant } from '../../models/rentalrequest';

export function validateDPIAndNit(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const dpi = control.get('dpi_number')?.value;
    const nit = control.get('nit_number')?.value;
    const nationality = control.get('nationality')?.value;
    const passport = control.get('passport_number')?.value;

    if (dpi) {
      if (nit) {
        return null;
      } else {
        return { nitRequired: true };
      }
    } else if (passport) {
      if (nationality === 'Guatemala') {
        return { InvalidNationality: true };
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
    const passport = control.get('passport_number')?.value;
    const nit = control.get('nit_number')?.value;
    const dpi = control.get('dpi_number')?.value;

    if (passport) {
      if (nationality === 'Guatemala') {
        return { nationalityInvalid: true };
      }
    }

    if (!passport && nit) {
      if (dpi) {
        return null;
      } else {
        return { passportRequired: true }; // NIT no debe estar presente sin Pasaporte
      }
    }

    return null;
  };
}

export function nitNotRequiredIfForeignOrNotInGuatemala(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nationality = control.get('nationality')?.value;
    const nit = control.get('nit_number')?.value;
    const passport = control.get('passport_number')?.value;

    // Si el usuario usa pasaporte, el pasaporte es requerido y el NIT es opcional
    if (passport && !passport.trim()) {
      return { passportRequired: true };
    }

    // Si la nacionalidad o el país de residencia no son Guatemala, el NIT es opcional
    if (nationality !== 'Guatemala') {
      return null;
    }

    // Si la nacionalidad y el país de residencia son Guatemala, el NIT es requerido
    if (nationality === 'Guatemala' && !nit) {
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

export function validateLimitFineSelected(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const limitFine = control.get('limitFine')?.value;

    // Check if limitFine is undefined or null
    if (!limitFine || limitFine === undefined) {
      return { limitFineRequired: true };
    }
    return null; // Return null if validation passes
  };
}

@Component({
  selector: 'app-sucesion',
  templateUrl: './sucesion.component.html',
  styleUrls: ['./sucesion.component.css']
})
export class SuCesionComponent implements OnInit {
  formSubmitted = false;
  loading = false;
  rate: any;
  form: FormGroup;
  personalUser: FormGroup;
  sucesionDetails: FormGroup;
  herederoForm: FormGroup;
  enquiryArea: FormGroup;
  limitRate: FormGroup;
  ethnicForm: FormGroup;
  references: FormGroup;

  limitRentals: LimitRental[] = [];
  countries: any = [];
  departments: Department[] = [];
  municipalities: Municipality[] = [];
  lstMunicipalities: Municipality[] = [];
  lstMunicipalitiesResidence: Municipality[] = [];
  lstEthnicGroups: EthnicGroup[] = [];
  lstReferences: ReferencePerson[] = [];
  lstRates: Rate[] = [];
  lstRatesFilter: Rate[] = [];

  isLimitRateValid: boolean = true;

  user: any;
  extUserPI: any;
  extUserPJ: any;
  currentlyEditing: number | null = null;
  rentalRequest: any;
  lstSolicitants: Solicitant[] = [];
  solicitant: any;
  solicitantType: number = 1;
  numSolicitants = 0;
  currentlyEditingType: number | null = null;
  addingFiador: boolean = true;

  currentlyEditingHeredero: number | null = null;
  lstHerederos: any[] = [];
  tempSucesionDetails: any = null; 
  editingIndex: number | null = null;
  isEditing: boolean = false; 
  isForeign: boolean = false;
  
  ratesGuardados: { id: number, rate: Rate, amount: number }[] = [];
  isReferenceValid
  currentReference: number | null = null;

  files: { file: File, documentType: string }[] = [];
  data: any;
  @ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;

  maxDate: string;
  
  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private requestService: RequestService,
    private authService: AuthService,
    private userService: UserService,
    private fileUploadService: FileUploadService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    this.maxDate = this.getMaxDateFor18Plus();

    this.form = this.fb.group({
      status: ['3', Validators.required],
      persona: ['1', Validators.required]
    })

    this.form.get('persona')?.valueChanges.subscribe(selectedValue => {
      this.personalUser.patchValue({
        solicitant_type: selectedValue
      })
    })

    this.personalUser = fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      id_type: ['', Validators.required],
      dpi_number: ['', Validators.required],
      solicitant_type: [1, Validators.required],

      day_of_birth: ['', Validators.required],

      nit_number: ['', Validators.required],
      gender: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      department_of_birth_id: ['', Validators.required],
      municipality_of_birth_id: ['', Validators.required],

      country_birth: ['', Validators.nullValidator],
      passport_number: ['', Validators.nullValidator],

      nationality: ['', Validators.nullValidator],
      telephone: ['', Validators.nullValidator],
      company_name: ['', Validators.nullValidator],
      trade_name: ['', Validators.nullValidator],
      company_nit: ['', Validators.nullValidator],
      address_avenue: ['', Validators.required],
      no_apto: ['', Validators.required],
      zone: ['', Validators.required],
      colonia: ['', Validators.required],
      finca: ['', Validators.required],
      department_residence: ['', Validators.required],
      residence_municipality: ['', Validators.required],
    }, {
      validators: [validateDPIAndNit(), nitNotRequiredIfForeignOrNotInGuatemala(), validatePassportAndNit()]
    }
    );
    
    this.sucesionDetails = this.fb.group({
      fecha: ['', Validators.required],
      emitido_por: ['', Validators.required],
      colegiado_no: ['', Validators.required],
      notario: [false, Validators.required],
      juez: [false, Validators.required],
      organo_jurisdiccional: ['', Validators.nullValidator],
      heredero_anterior: ['', Validators.required]
    });

    this.herederoForm = this.fb.group({
      full_name: ['', Validators.required],
    });
    

    this.enquiryArea = this.fb.group({
      enquiry_date: [{ value: this.getTodayDate(), disabled: true }],
      avenue: ['', Validators.required],
      no_apto: ['', Validators.required],
      zone: [''],
      colonia: ['', Validators.required],
      finca: [''],
      department_residence: ['', Validators.required],
      residence_municipality: ['', Validators.required]
    });

    this.limitRate = this.fb.group({
      typeRate: ['', Validators.required],
      limitFine: ['', Validators.required],
      meassureRate: ['', Validators.required]
    }, {
      validators: [validateLimitFineSelected()]  // Add the custom validator here
    });

    this.ethnicForm = this.fb.group({
      ethnic_group: ['', Validators.required]
    });

    this.references = this.fb.group({
      full_name: ['', Validators.required],
      telephone_reference: ['', Validators.required],
      type: ['', Validators.required]
    });
  }

  ngOnInit(): void {

    ModalSimple.fire({
      text: 'Recuerde presionar el botón verde de enviar en la pestaña “Flujo y acciones” para que su solicitud sea enviada a Ocret',
      icon: 'info',
      confirmButtonText: 'Entiendo'
  });

    this.loading = true;
    this.requestService.getCountries().subscribe({
      next: (response: any) => this.countries = response,
      error: (error) => console.log(error)
    });

    this.requestService.getDepartments().subscribe({
      next: (response: Department[]) => this.departments = response,
      error: (error) => console.log(error)
    });
    console.log(`this.departments: ${this.departments}`);

    this.requestService.getMunicipalities().subscribe({
      next: (response: Municipality[]) => this.municipalities = response,
      error: (error) => console.log(error)
    });
    console.log(this.municipalities);

    this.requestService.getEthnics().subscribe({
      next: (response: EthnicGroup[]) => this.lstEthnicGroups = response,
      error: (error) => console.log(error)
    });

    this.requestService.getRates().subscribe({
      next: (response: Rate[]) => this.lstRates = response,
      error: (error) => console.log(error),
    })
    console.log(`this.lstRates: ${this.lstRates}`);

    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.user = data;
        this.setForm();
      },
      error: (error) => console.error(error)
    })

    this.getUserData();
    this.data = {
      foliod_id: 'some random id',
      user_id: 2,
    }
    console.log(this.data);

      // Log the current value of the type control when it changes
      this.references.get('type')?.valueChanges.subscribe(value => {
        console.log('Selected reference type:', value);
      });
  
      // Listen for changes in the id_type field
      this.personalUser.get('id_type')?.valueChanges.subscribe((idType) => {
        if (idType === 1) {
          this.onDpiSelected();
          this.personalUser.get('municipality_of_birth_id')?.enable();
          this.personalUser.get('department_of_birth_id')?.enable();
        } else if (idType === 2) {
          this.onPassportSelected();
          this.personalUser.patchValue({
            municipality_of_birth_id: 333,
            department_of_birth_id: 23,
          });
          this.personalUser.get('municipality_of_birth_id')?.disable();
          this.personalUser.get('department_of_birth_id')?.disable();
        }
      });
  
      this.personalUser.get('dpi_number')?.valueChanges.subscribe((value) => {
        if (value && this.personalUser.get('id_type')?.value === 1) {
          this.onDpiSelected();
        }
      });

    this.transformToUppercase(this.personalUser);
    this.transformToUppercase(this.references);
    this.transformToUppercase(this.enquiryArea);
    this.transformToUppercase(this.limitRate);
    this.transformToUppercase(this.ethnicForm);
    this.transformToUppercase(this.form);
    this.transformToUppercase(this.sucesionDetails);
    this.transformToUppercase(this.herederoForm);

    this.loading = false;
  }

  getUserData() {
    this.loading = true;
    this.userService.getAccountTypeByCustomId(this.user.id).pipe(
      switchMap(data => {
        console.log(data);
        if (data.tipo_cuenta === 'PI') {
          return this.userService.getExternalUser1ByCustomId(this.user.id).pipe(
            map(user => ({ type: 'PI', data: user }))
          );
        } else if (data.tipo_cuenta === 'PJ') {
          return this.userService.getExternalUser2ByCustomId(this.user.id).pipe(
            map(user => ({ type: 'PJ', data: user }))
          );
        }
        return EMPTY;
      })
    )
    .subscribe({
      next: response => {
        if (response.type === 'PI') {
          this.extUserPI = response.data;
          this.form.get('persona')?.setValue(1);  // Setear como Persona Individual
          this.form.get('persona')?.disable();    // Deshabilitar el control para que no se pueda cambiar
          this.patchPersonalData();               // Llenar los datos de la persona individual
        } else if (response.type === 'PJ') {
          this.extUserPJ = response.data;
          this.form.get('persona')?.setValue(3);  // Setear como Persona Jurídica
          this.form.get('persona')?.disable();    // Deshabilitar el control para que no se pueda cambiar
          this.patchCompanyData();                // Llenar los datos de la persona jurídica
        }

        // Map nationality to code and set the select value
        const nationalityCode = this.mapNationalityToCode(response.data.nacionalidad || '');
        if (nationalityCode) {
          this.personalUser.patchValue({ nationality: nationalityCode });
        }
    
        // Determinar si es DPI o Pasaporte y seleccionar el valor adecuado
        if (response.data.pasaporte) {
          this.personalUser.get('id_type')?.setValue(2);  // Seleccionar Pasaporte
          this.setTypeDocument(2);  // Llamar a setTypeDocument para aplicar validadores y mostrar campos
        } else {
          this.personalUser.get('id_type')?.setValue(1);  // Seleccionar DPI
          this.setTypeDocument(1);  // Llamar a setTypeDocument para aplicar validadores y mostrar campos
        }
    
        // Deshabilitar el control para que no se pueda cambiar
        this.personalUser.get('id_type')?.disable();
    
        this.loading = false;
        console.log("Received data:", response);
      },
      error: error => {
        this.loading = false;
        console.error("Failed to load data", error);
      }
    });
    
  }

  setTypePerson(args: any) {

    const typePerson: number = args.target.value;

    if (typePerson == 3) {
      this.uf['company_name'].setValidators([Validators.required]);
      this.uf['trade_name'].setValidators([Validators.required]);
      this.uf['company_nit'].setValidators([Validators.required]);

      setTimeout(() => {
        this.patchCompanyData();
      }, 0);

    } else {
      this.uf['company_name'].setValidators(null);
      this.uf['trade_name'].setValidators(null);
      this.uf['company_nit'].setValidators(null);

      this.uf['company_name'].patchValue(null);
      this.uf['trade_name'].patchValue(null);
      this.uf['company_nit'].patchValue(null);

      setTimeout(() => {
        this.patchPersonalData();
      }, 0);
    }
  }

  setTypeDocument(typeDocument: number) {
    if (typeDocument == 2) {
      this.uf['passport_number'].setValidators([Validators.required]);
      this.uf['nationality'].setValidators([Validators.required]);

      this.uf['dpi_number'].setValidators(null);
      this.uf['dpi_number'].patchValue(null);

      this.uf['nit_number'].setValidators(null);

    } else {
      this.uf['passport_number'].setValidators(null);
      this.uf['passport_number'].patchValue(null);

      this.uf['dpi_number'].setValidators([Validators.required]);
      this.uf['nit_number'].setValidators([Validators.required]);



    }
    setTimeout(() => {
      this.patchDocumentData(typeDocument);
    }, 0);
  }

  patchCompanyData() {
    this.loading = true;
    if (this.extUserPJ) {
      console.log('patchCompanyData');
      const firstName = [
        this.extUserPJ.primer_nombre_representante || '',
        this.extUserPJ.segundo_nombre_representante || '',
        this.extUserPJ.otros_nombres_representante || ''
      ].join(' ').trim();

      const lastName = [
        this.extUserPJ.primer_apellido_representante || '',
        this.extUserPJ.segundo_apellido_representante || '',
        this.extUserPJ.apellido_casada_representante || ''
      ].join(' ').trim();

      this.personalUser.patchValue({
        company_name: this.extUserPJ.nombre_sociedad || '',
        trade_name: this.extUserPJ.nombre_comercial || '',
        company_nit: this.extUserPJ.nit_sociedad || '',
        //Rep data
        first_name: firstName,
        last_name: lastName,
        email: this.user.email || '',
        nationality: this.extUserPJ.nacionalidad_representante || '',
        telephone: this.extUserPJ.numero_telefono_representante || '',
      });
    }
    this.loading = false;
  }

  patchPersonalData() {
    this.loading = true;
    if (this.extUserPI) {
      console.log('patchPersonalData');
      const firstName = [
        this.extUserPI.primer_nombre || '',
        this.extUserPI.segundo_nombre || '',
        this.extUserPI.otros_nombres || ''
      ].join(' ').trim();

      const lastName = [
        this.extUserPI.primer_apellido || '',
        this.extUserPI.segundo_apellido || '',
        this.extUserPI.apellido_casada || ''
      ].join(' ').trim();

      this.personalUser.patchValue({
        first_name: firstName,
        last_name: lastName,
        email: this.user.email || '',
        nationality: this.extUserPI.nacionalidad || '',
        telephone: this.extUserPI.numero_telefono || '',
      });

    }
    this.loading = false;
  }

  patchDocumentData(id_type: number) {
    if (this.numSolicitants > 0) {
      return;
    }
    if (id_type == 1) {
      this.personalUser.patchValue({
        dpi_number: this.user.dpi || '',
        nit_number: this.user.nit || '',
      })
    } else if (id_type == 2) {
      this.personalUser.patchValue({
        passport_number: this.user.passport || '',
        nit_number: this.user.nit || '',
      });
    }
  }


  setForm() {
    this.personalUser.patchValue(this.user);
    this.disableFieldsForMainSolicitant();
  }
  resetForm() {
    this.personalUser.reset();
    Object.keys(this.personalUser.controls).forEach(key => {
      this.personalUser.get(key)?.setValidators(null);
      this.personalUser.get(key)?.patchValue(null);
      this.personalUser.get(key)?.updateValueAndValidity();
    });
    this.currentlyEditing = null;

    if (this.numSolicitants === 0) {
      this.disableFieldsForMainSolicitant();
    } else {
      this.personalUser.enable();
    }
  }

  disableFieldsForMainSolicitant() {
    this.loading = true;
    const alwaysDisabledFields = [
      'first_name', 'last_name', 'dpi_number', 'email', 'telephone', 'nit_number', 'passport_number', 'nationality'];

    alwaysDisabledFields.forEach(field => {
      this.personalUser.get(field)?.disable();
    });

    const editableFields = ['gender', 'day_of_birth', 'department_of_birth_id', 'municipality_of_birth_id', 'address_avenue',
      'no_apto', 'zone', 'colonia'];
    editableFields.forEach(field => {
      this.personalUser.get(field)?.enable();
    });

    this.loading = false;
  }

  disableRadioOptions() {
    const documentOptions = ['type_dpi', 'passport']; // Radio button IDs
  
    documentOptions.forEach(option => {
      const radioElement = document.getElementById(option) as HTMLInputElement;
      if (radioElement) {
        radioElement.disabled = true; // Disable the radio button
      }
    });
  }

  // refactored code as of 10/16/2024
  addSolicitant() {
    if (!this.personalUser.valid) {
      ModalSimple.fire({ 
        text: 'Por favor, verifique que los datos sean correctos.', 
        icon: 'warning' 
      });
      return;
    }

    if (this.personalUser.get('id_type')?.value === 1) {
      this.onDpiSelected();
    }
  
    const formValue = this.personalUser.getRawValue();
    formValue.solicitant_type = 1; // Mark as applicant
  
    // Convert nationality code to name before adding to the list
    const nationalityName = this.getCountryNameByCode(formValue.nationality);
    formValue.nationality = nationalityName;

    // Ensure `country_birth` is saved correctly
    const birthCountryName = this.getCountryNameByCode(formValue.country_birth);
    formValue.country_birth = birthCountryName;
  
    const solicitantData = { ...formValue };
  
    // Ensure main applicant is not saved as a fiador
    if (this.currentlyEditing === 0 && formValue.solicitant_type === 2) {
      ModalSimple.fire({
        text: 'El solicitante principal no puede ser guardado como fiador.',
        icon: 'error'
      });
      return;
    }
  
    if (this.currentlyEditing !== null) {
      // Update the existing applicant
      this.lstSolicitants[this.currentlyEditing] = solicitantData;
      ModalSimple.fire({
        text: 'Solicitante actualizado exitosamente.',
        icon: 'success'
      });
      this.currentlyEditing = null; // Reset editing index
    } else {
      // Add a new applicant
      this.lstSolicitants.push(solicitantData);
      ModalSimple.fire({
        text: 'Solicitante agregado exitosamente.',
        icon: 'success'
      });
    }
  
    this.numSolicitants = this.lstSolicitants.length;
    this.resetForm(); // Clear the form after adding
    this.addingFiador = true;

    console.log(this.lstSolicitants);
  }

  addFiador() {
    if (!this.personalUser.valid) {
      ModalSimple.fire({
        text: 'Por favor, verifique que los datos sean correctos.',
        icon: 'warning'
      });
      return;
    }
  
    if (this.personalUser.get('id_type')?.value === 1) {
      this.onDpiSelected();
    }
    const formValue = this.personalUser.getRawValue();
    formValue.solicitant_type = 2; // Mark as fiador

    // Convert nationality and country_birth to names before saving
    formValue.nationality = this.getCountryNameByCode(formValue.nationality);
    formValue.country_birth = this.getCountryNameByCode(formValue.country_birth);

    const solicitantData = { ...formValue };
  
    // Check if it's the first applicant being added
    if (this.lstSolicitants.length === 0) {
      ModalSimple.fire({
        text: 'El primer solicitante no puede ser un fiador.',
        icon: 'error'
      });
      return;
    }
  
    // Check if a fiador already exists (excluding the one being edited)
    const fiadorExists = this.lstSolicitants.some(
      (s, index) => s.solicitant_type === 2 && index !== this.currentlyEditing
    );
  
    if (fiadorExists && this.currentlyEditing === null) {
      ModalSimple.fire({
        text: 'Solo puede haber un fiador en la lista.',
        icon: 'warning'
      });
      return;
    }
  
    if (this.currentlyEditing !== null) {
      // Update existing fiador
      this.lstSolicitants[this.currentlyEditing] = solicitantData;
      ModalSimple.fire({
        text: 'Fiador actualizado exitosamente.',
        icon: 'success'
      });
    } else {
      // Add new fiador
      this.lstSolicitants.push(solicitantData);
      ModalSimple.fire({
        text: 'Fiador agregado exitosamente.',
        icon: 'success'
      });
    }
  
    this.currentlyEditing = null; // Reset editing index
    this.resetForm();
    this.addingFiador = true;
    console.log(this.lstSolicitants);
  }  
  
  isFormIncomplete(formValue: any): boolean {
    return (
      !formValue.first_name || !formValue.last_name || 
      !formValue.email || !formValue.telephone || 
      !formValue.nationality || 
      !formValue.department_of_birth_id || !formValue.municipality_of_birth_id
    );
  }

  get canAddGuarantor(): boolean {
    const isEditingFiador = this.currentlyEditing !== null 
                            && this.lstSolicitants[this.currentlyEditing]?.solicitant_type === 2;
  
    const fiadorExists = this.lstSolicitants.some(
      (s, index) => s.solicitant_type === 2 && index !== this.currentlyEditing
    );
  
    return !fiadorExists || isEditingFiador;
  }   

  editSolicitant(index: number) {
    this.currentlyEditing = index;
    const selectedSolicitant = this.lstSolicitants[index];
  
    const nationalityCode = this.mapNationalityToCode(selectedSolicitant.nationality) || '';
    const birthCountryCode = this.mapNationalityToCode(String(selectedSolicitant.country_birth)) || '';

    this.disableRadioOptions();

    // Patch the form with the solicitant data
    this.personalUser.patchValue({
      ...selectedSolicitant,
      nationality: nationalityCode, // Ensure this is correctly mapped
      country_birth: birthCountryCode,
    });
  
    // Disable the nationality field for the main applicant (first solicitant)
    if (this.currentlyEditing === 0) {
      this.disableFieldsForMainSolicitant();
    } else {
      this.personalUser.get('nationality')?.enable(); // Enable for other applicants
    }
  
    // Ensure that nationality gets updated properly if ID type is DPI (type 1)
    if (selectedSolicitant.id_type === 1) {
      setTimeout(() => {
        this.personalUser.patchValue({
          nationality: 'GT', // Ensure Guatemala (GT code) is set for DPI users
        });
      });
    }
  
    // Set the fiador flag based on the type of solicitant
    this.addingFiador = selectedSolicitant.solicitant_type === 2;
  
    this.personalUser.markAllAsTouched();
  
    // Debug: Log the updated form value for troubleshooting
    console.log('Patched Form Value:', this.personalUser.value);
  }    
   
  removeSolicitant(index: number) {
    if (index === 0) {
      ModalSimple.fire({ text: 'No se puede eliminar el solicitante principal.', icon: 'warning' });
      return;
    }
  
    ModalConfirmar.fire({ text: '¿Está seguro de que desea eliminar este solicitante?', icon: 'warning' }).then(result => {
      if (result.isConfirmed) {
        this.lstSolicitants.splice(index, 1);
        this.numSolicitants--;
        ModalSimple.fire({ text: 'Solicitante eliminado exitosamente.', icon: 'success' });
      }
    });
  }  
  
  getSolicitantTypeDescription(type: number): string {
    const types = {
      1: 'Solicitante',
      2: 'Fiador',
      3: 'Solicitante adicional'
    };
    return types[type] || 'Desconocido';
  }
  // refactored code as of 10/16/2024 ends


    // QA Siro 18. 
    typeRateMap: { [key: number]: string } = {
      1: 'Océanos',
      2: 'Lagos y Ríos'
    };
  
  addLimitRate() {
    this.limitRate.markAllAsTouched();  // Mark all form fields as touched for validation purposes
  
    if (this.limitRate.valid) {
      const formValue = this.limitRate.value;
  
      const selectedRate = formValue.limitFine;
      const typeRate = formValue.typeRate;
      const newMeassure = formValue.meassureRate;
      const rateId = formValue.limitFine.id;
      const numericLimitRate = this.convertLimitRateToNumber(selectedRate.limit_rate);
  
      // Check if we are in editing mode
      if (this.isEditing && this.editingIndex !== null) {
        const oldMeassure = this.limitRentals[this.editingIndex]?.meassure || 0;
        const currentSum = this.sumMeassureForTypeAndRate(typeRate, selectedRate) - oldMeassure;
        const projectedTotal = currentSum + newMeassure;
  
        if (projectedTotal > numericLimitRate) {
          ModalSimple.fire({
            text: `El total de los metros cuadrados (${projectedTotal} Mts) excede el límite permitido (${numericLimitRate} Mts). No se puede agregar más metros cuadrados para este tipo y finalidad.`,
            icon: 'warning'
          });
          return;
        }
  
        this.limitRentals[this.editingIndex] = {
          id: rateId,
          meassure: newMeassure,
          type: typeRate,
          rate: selectedRate.rate,
          limit_rate: numericLimitRate.toLocaleString('es-GT') + ' Mts'
        };
  
        this.resetLimitRateForm();
        ModalSimple.fire({
          text: 'Límite de arrendamiento actualizado exitosamente.',
          icon: 'success'
        });
        
      } else {
        const currentSum = this.sumMeassureForTypeAndRate(typeRate, selectedRate);
        const projectedTotal = currentSum + newMeassure;
  
        if (projectedTotal > numericLimitRate) {
          ModalSimple.fire({
            text: `El total de los metros cuadrados (${projectedTotal} Mts) excede el límite permitido (${numericLimitRate} Mts). No se puede agregar más metros cuadrados para este tipo y finalidad.`,
            icon: 'warning'
          });
          return;
        }
  
        const rateValue: LimitRental = {
          id: rateId,
          meassure: newMeassure,
          type: typeRate,
          rate: selectedRate.rate,
          limit_rate: numericLimitRate.toLocaleString('es-GT') + ' Mts'
        };
  
        this.limitRentals.push(rateValue);
        this.resetLimitRateForm();
  
        ModalSimple.fire({
          text: 'Límite de arrendamiento agregado exitosamente.',
          icon: 'success'
        });
      }
    } else {
      ModalSimple.fire({
        text: 'Por favor, complete los campos requeridos.',
        icon: 'warning'
      });
    }
  }
  
  // Helper function to extract and convert limit_rate to a number
  convertLimitRateToNumber(limitRateString: string): number {
    console.log('Original limit_rate string:', limitRateString);
  
    // Remove " Mts" from the string
    let numericString = limitRateString.replace(' Mts', '');
  
    // Remove commas
    numericString = numericString.replace(/,/g, '');
  
    // Convert to a float
    const numericValue = parseFloat(numericString);
  
    console.log('Converted numeric value from limit_rate:', numericValue);
    return numericValue;
  }
  
  editLimitRate(index: number) {
    this.editingIndex = index;
    this.isEditing = true;
  
    const rateToEdit = this.limitRentals[index];
    
    // Populate the form with the values of the selected item to edit
    this.limitRate.patchValue({
      typeRate: rateToEdit.type,
      limitFine: this.lstRatesFilter.find(rate => rate.rate === rateToEdit.rate), // Assuming rateToEdit.rate exists in the list
      meassureRate: rateToEdit.meassure
    });
  
    console.log(`Editing Limit Rate at index ${index}`, rateToEdit);
  }
  
  eliminarRate(id: number) {
    ModalEliminar.fire({ text: '¿Eliminar este límite y monto de arrendamiento?' }).then(result => {
      if (result.isConfirmed) {
        // No se envía ninguna solicitud al servidor, solo se elimina del frontend
        this.loading = true;
  
        // Eliminamos el item del array `ratesGuardados` de manera inmutable
        this.ratesGuardados = this.ratesGuardados.filter(d => d.id !== id);
  
        this.loading = false;
  
        // Mostramos el modal de éxito
        ModalSimple.fire({
          icon: 'success',
          text: 'Se eliminó el límite y monto de arrendamiento.'
        }).then(() => {
          // Reiniciar el formulario de límite de tarifa
          this.limitRate.reset();
        });
      }
    });
  }
  
  // Helper method to sum the meassure values excluding the currently edited value (if editing)
  sumMeassureForTypeAndRate(typeRate: number, selectedRate: Rate, excludeIndex?: number): number {
    const sum = this.limitRentals
      .filter((rate, index) => rate.type === typeRate && rate.rate === selectedRate.rate && index !== excludeIndex)  // Exclude the current index being edited
      .reduce((sum, current) => sum + current.meassure, 0);  // Sum up the meassures
  
    // Log the result of the sum
    console.log(`Summed Meassures for type ${typeRate} and rate ${selectedRate.rate}:`, sum);
  
    return sum;  // Return the sum
  }
  
  // Reset the form after editing or adding (updated)
  resetLimitRateForm() {
    this.limitRate.reset();
    this.isEditing = false;
    this.editingIndex = null;
  }
  
  // Deleting a limit rental
  removeLimitRate(index: number) {
    ModalConfirmar.fire({
      text: '¿Está seguro de que desea eliminar este límite de arrendamiento?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (result.isConfirmed) {
        // Remove the selected entry from the limitRentals array
        this.limitRentals.splice(index, 1);
  
        // Log the updated limitRentals
        console.log('Updated Limit Rentals after deletion:', this.limitRentals);
  
        ModalSimple.fire({
          text: 'Límite de arrendamiento eliminado exitosamente.',
          icon: 'success'
        });
      }
    });
  }
  
  getTotalMeassures(): number {
    return this.limitRentals.reduce((sum, item) => sum + item.meassure, 0);
  }
  
  getGroupedTotals(): any[] {
    const groupedTotals = this.limitRentals.reduce((acc, item) => {
      const key = `${item.type}-${item.rate}`;
      if (!acc[key]) {
        acc[key] = {
          type: item.type,
          rate: item.rate,
          totalMeassure: 0,
        };
      }
      acc[key].totalMeassure += item.meassure;
      return acc;
    }, {});
  
    // Convert the grouped object to an array for easier iteration in the template
    return Object.values(groupedTotals);
  }
  
  getTotalOfAllLimits(): number {
    // Calculate the total of all grouped totals
    return this.getGroupedTotals().reduce((sum, total) => sum + total.totalMeassure, 0);
  }
  
  // QA Siro 18. ends

  // references

  addReference() {
    this.references.markAllAsTouched();

    if (this.references.valid) {
      const formValue = this.references.value;

      if (this.currentReference !== null) {
        // If editing, update the existing reference
        this.lstReferences[this.currentReference] = formValue;
        this.currentReference = null; // Reset editing index
        ModalSimple.fire({ text: 'Referencia actualizada exitosamente.', icon: 'success' });
      } else {
        // Add new reference
        this.lstReferences.push(formValue);
        this.isReferenceValid = this.lstReferences.length > 0;
        ModalSimple.fire({ text: 'Referencia agregada exitosamente.', icon: 'success' });
      }

      this.references.reset(); // Reset the form
    } else {
      ModalSimple.fire({ text: 'Por favor complete los campos requeridos.', icon: 'warning' });
    }
  }

  // Edit an existing reference
  editReference(index: number) {
    this.currentReference = index; // Set the editing index
    const reference = this.lstReferences[index];
    this.references.patchValue(reference); // Populate the form with the selected reference
  }

  // Delete a reference from the list
  removeReference(index: number) {
    ModalConfirmar.fire({ text: '¿Está seguro de que desea eliminar esta referencia?' }).then(result => {
      if (result.isConfirmed) {
        this.lstReferences.splice(index, 1);
        this.isReferenceValid = this.lstReferences.length > 0;
        ModalSimple.fire({ text: 'Referencia eliminada exitosamente.', icon: 'success' });
      }
    });
  }

  // Reset the form and cancel editing
  cancelEdit() {
    this.references.reset(); // Reset the form
    this.currentReference = null; // Reset editing index
  }

  // references ends here

  goRate(stepper: MatStepper) {
    this.personalUser.markAllAsTouched();

    if (this.personalUser.invalid) {
      console.log('The following fields in personalUser are invalid:');
      this.checkInvalidFields(this.personalUser);  // Check and log invalid fields
    }

    if (this.lstSolicitants.length > 0) {
      stepper.next();
    }
  }

  goDocuments(stepper: MatStepper) {
    this.enquiryArea.markAllAsTouched();

    if (this.enquiryArea.invalid) {
      console.log('The following fields are invalid:');
      this.checkInvalidFields(this.enquiryArea);  // Check and log invalid fields
    }

    if (this.limitRentals.length == 0) this.isLimitRateValid = false;

    if (this.enquiryArea.valid && this.limitRentals.length > 0) {
      this.isLimitRateValid = true;

      this.enquiryArea.markAsUntouched;

      stepper.next()
    }
  }

  submitForm() {
    this.loading = true;
  
    // Prepare folio data
    const folioData: FolioForm = {
      user_id: this.user.id,
      ethnic_id: this.ethnicForm.value.ethnic_group.id,
      status: this.form.value.status,
      status_anterior: '0',
      historial_status: [{
        fecha: new Date().toISOString(),
        id_usuario: this.user?.id,
        status: '3'
      }]
    };
  
    // Send request to create folio
    this.requestService.postMainFolios(folioData).subscribe({
      next: (response) => {
        const folioId = response.id; // Get folioId based on the response
        this.data = { ...this.data, folio_id: folioId, user_id: this.user.id };
        console.log('Folio created successfully:', response);
  
        // Send the type of trámite with the folio_id and type 'S' (for sucesion)
        const tipoTramiteData = { folio: folioId, tipo_tramite: 'S' };
        this.requestService.postFolioTipoTramite(tipoTramiteData).subscribe({
          next: () => console.log('Tipo de trámite guardado exitosamente.'),
          error: err => console.error('Error guardando el tipo de trámite:', err)
        });

        // Enviar la dirección del inmueble
        const direccionInmuebleData = {
          folio: folioId,
          ...this.enquiryArea.getRawValue(), // Extracts all values from enquiryArea form group
        };

        this.requestService.postDireccionInmueble(direccionInmuebleData).subscribe({
          next: () => console.log('Dirección del inmueble guardada exitosamente.'),
          error: err => console.error('Error guardando la dirección del inmueble:', err)
        });
  
        this.submitSucesionDetails();
        // Prepare herederos data
        const herederosData = this.lstHerederos.map(heredero => ({
          full_name: heredero.full_name,
          folio: folioId  // Associate each heredero with the created folio_id
        }));
  
        console.log('Herederos data to be sent:', herederosData);
  
        // Create associated herederos
        herederosData.forEach(herederoData => {
          this.requestService.createHeredero(herederoData).subscribe({
            next: (response) => {
              console.log('Heredero added successfully:', response);
            },
            error: err => {
              console.error('Error adding heredero:', err);
            }
          });
        });

        // Create associated data
        const createRequests: Observable<any>[] = [];
  
        // Handle solicitants data and addresses in a similar way
        const solicitantsData = this.lstSolicitants.map(solicitant => ({
          solicitant_type: solicitant.solicitant_type,
          first_name: solicitant.first_name,
          last_name: solicitant.last_name,
          birth_country: solicitant.country_birth,
          nationality: solicitant.nationality,
          dpi: solicitant.dpi_number,
          nit: solicitant.nit_number,
          passport: solicitant.passport_number,
          date_of_birth: solicitant.day_of_birth,
          department_of_birth_id: solicitant.department_of_birth_id,
          municipality_of_birth_id: solicitant.municipality_of_birth_id,
          telephone: solicitant.telephone,
          gender: solicitant.gender,
          email: solicitant.email || this.user.email,
          folio_id: folioId,
          address: {
            avenue: solicitant.address_avenue,
            no_apto: solicitant.no_apto,
            zone: solicitant.zone,
            colonia: solicitant.colonia,
            finca: solicitant.finca,
            department_residence: solicitant.department_residence,
            residence_municipality: solicitant.residence_municipality
          }
        }));
  
        // Initialize an array for creating solicitants and addresses
        let addressRequests: Observable<any>[] = [];
  
        solicitantsData.forEach(data => {
          let request = this.requestService.postSolicitant(data).pipe(
            switchMap(solicitantResponse => {
              console.log('Solicitant Response:', solicitantResponse);
              let addressData = { ...data.address, solicitant: solicitantResponse.id };
              return this.requestService.postAddress(addressData);
            })
          );
          addressRequests.push(request);
        });
  
        // Wait for all addresses to be created before creating rates
        forkJoin(addressRequests).subscribe(addressResponses => {
          console.log('All addresses have been created:', addressResponses);
  
          // Now create the rates
          let ratesData = this.limitRentals.map(rate => {
            return {
              date_rate: this.enquiryArea.controls['enquiry_date'].value,
              rate_amount: rate.id, // Asegúrate de ajustar esto si 'id' no es la propiedad correcta
              folio: folioId,
              address: addressResponses[0].id, // Asumiendo que esto es un número
              amount: rate.meassure 
            };
          });
  
          ratesData.forEach(rateData => {
            createRequests.push(this.requestService.postRate(rateData));
          });
  
          // Prepare references data
          const referencesData = this.lstReferences.map(reference => ({
            full_name: reference.full_name,
            telephone: reference.telephone_reference,
            type: reference.type,
            folio: folioId
          }));
  
          referencesData.forEach(referenceData => {
            createRequests.push(this.requestService.postReference(referenceData));
          });
  
          // Finally, execute all requests for rates and references
          forkJoin(createRequests).subscribe({
            next: () => {
              console.log('All data created successfully');
              ModalSimple.fire({ text: 'Se guardó la solicitud exitosamente.' });
              this.router.navigate(['inbox']);
              this.loading = false;
            },
            error: error => {
              console.error('Error creating data:', error);
            }
          });
        });
      },
      error: error => {
        this.loading = false;
        console.error('Error saving folio:', error);
      }
    });
  }  

  onFileUploaded(event: {
    file: File,
    documentType: string,
  }) {
    this.files.push(event);
    console.log('Files to upload:', this.files);
  }

  get uf() {
    return this.personalUser.controls;
  }

  get er() {
    return this.enquiryArea.controls;
  }

  get lr() {
    return this.limitRate.controls;
  }

  selectRateType(event: any) {
    const selectedId = event.target.value;
    const ratesControl = this.limitRate.controls['limitFine'];

    this.lstRatesFilter = [];
    this.lstRatesFilter = this.lstRates.filter(x => x.type_rate == selectedId);

    ratesControl.setValue(null);
    ratesControl.patchValue({ options: this.lstRatesFilter });
  }

  getMunicipality(event: any, dropdownName: string) {
    const selectedId = event.target.value;
    const cityControl = this.uf[`${dropdownName}municipality`];

    if (selectedId != '') {
      if (dropdownName == 'birthday_') {
        this.lstMunicipalities = [];
        this.lstMunicipalities = this.municipalities.filter(x => x.departamento == selectedId);

        cityControl.setValue(null);
        cityControl.patchValue({ options: this.lstMunicipalities });
      } else {
        this.lstMunicipalitiesResidence = [];
        this.lstMunicipalitiesResidence = this.municipalities.filter(x => x.departamento == selectedId);

        cityControl.setValue(null);
        cityControl.patchValue({ options: this.lstMunicipalitiesResidence });
      }
    }
  }

  getTodayDate(): string {
    const today = new Date();
    const day = ('0' + today.getDate()).slice(-2); // Pad single digit days with a 0
    const month = ('0' + (today.getMonth() + 1)).slice(-2); // January is 0, so add 1
    const year = today.getFullYear();
    return `${year}-${month}-${day}`;
  }
  getMaxDateFor18Plus(): string {
    const today = new Date();
    const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());

    // Format the date as 'YYYY-MM-DD' for the date input
    return maxDate.toISOString().split('T')[0];
  }

  submitSucesionDetails() {
    this.sucesionDetails.markAllAsTouched(); // Mark all fields as touched for validation

    if (!this.sucesionDetails.valid) {
        console.error('El formulario no es válido.');
        return;
    }

    this.loading = true;

    const sucesionData = this.sucesionDetails.value;
    
    // Verifica si el folio_id está disponible
    if (!this.data.folio_id) {
        console.log('Guardando los datos temporalmente:', sucesionData);
        this.tempSucesionDetails = { ...sucesionData }; // Guardar temporalmente
        this.loading = false;
        return;
    }

    // Prepare the data for submission
    const sucesionDetail = {
        folio: this.data.folio_id,
        ...sucesionData
    };

    // Call service to create sucesion detail
    this.requestService.createSucesionDetail(sucesionDetail).subscribe({
        next: (response) => {
            console.log('Sucesión creada exitosamente:', response);
            this.loading = false;
            this.router.navigate(['/inbox']); // Navigate to another route after successful submission
        },
        error: (error) => {
            console.error('Error al crear la sucesión:', error);
            this.loading = false;
        }
    });
}

onNotarioSelected() {
  const notarioSelected = this.sucesionDetails.get('notario')?.value;
  if (!notarioSelected) {
      this.sucesionDetails.get('colegiado_no')?.reset();
  }
}

onJuezSelected() {
  const juezSelected = this.sucesionDetails.get('juez')?.value;
  if (!juezSelected) {
      this.sucesionDetails.get('organo_jurisdiccional')?.reset();
  }
}

// for adding herederos
addHeredero() {
  console.log(this.herederoForm.value);
  console.log(this.herederoForm.valid);

  if (this.herederoForm.valid) {
    ModalConfirmar.fire({ text: '¿Está seguro de que desea agregar este heredero?' }).then(result => {
      if (result.isConfirmed) {
        if (this.currentlyEditingHeredero !== null) {
          // Update existing heredero
          this.lstHerederos[this.currentlyEditingHeredero] = this.herederoForm.getRawValue();
          ModalSimple.fire({
            text: 'Heredero actualizado exitosamente.',
            icon: 'success'
          });
        } else {
          // Add new heredero
          this.lstHerederos = [...this.lstHerederos, this.herederoForm.getRawValue()];
          ModalSimple.fire({
            text: 'Heredero agregado exitosamente.',
            icon: 'success'
          });
        }
        console.log(this.lstHerederos);
        this.resetHerederoForm();
      } else {
        ModalSimple.fire({
          text: 'Por favor, verifique que los datos sean correctos.',
          icon: 'warning'
        });
      }
    });
  }
}

editHeredero(index: number) {
  this.currentlyEditingHeredero = index;
  this.herederoForm.patchValue(this.lstHerederos[index]);
}

removeHeredero(index: number) {
  if (window.confirm('¿Está seguro de que desea eliminar este heredero?')) {
    this.lstHerederos.splice(index, 1);
    ModalSimple.fire({
      text: 'Heredero eliminado exitosamente.',
      icon: 'success'
    });
  }
}

resetHerederoForm() {
  this.herederoForm.reset();
  this.currentlyEditingHeredero = null;
}

checkInvalidFields(formGroup: FormGroup): void {
  Object.keys(formGroup.controls).forEach(key => {
    const control = formGroup.get(key);

    if (control instanceof FormGroup) {
      // If the control is a FormGroup, call the function recursively
      this.checkInvalidFields(control);
    } else if (control && control.invalid) {
      console.log(`Invalid Field: ${key}`, control.errors);
    }
  });
}

transformToUppercase(formGroup: FormGroup) {
  Object.keys(formGroup.controls).forEach(key => {
    const control = formGroup.get(key);
    if (control && control.valueChanges) {
      control.valueChanges.subscribe(value => {
        if (value && typeof value === 'string') {
          control.setValue(value.toUpperCase(), { emitEvent: false }); // Transform to uppercase
        }
      });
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

onCountryChange(event: any): void {
  const target = event.target as HTMLSelectElement;

  if (target && target.value) {
    console.log('Selected Nationality Code:', target.value);
    this.personalUser.patchValue({ country_birth: target.value });
  }
}

getCountryCode(countryName: string): string {
  const country = this.countries.find(c => c.name === countryName);
  return country ? country.code : '';
}

// Map the nationality name to its corresponding code
mapNationalityToCode(name: string): string | null {
if (!name) return null;

const nationality = this.countries.find(
  n => n.name.toLowerCase() === name.toLowerCase() // Case-insensitive comparison
);

return nationality ? nationality.code : null;
}

// Handle user selection change from the dropdown
onNationalityChange(event: Event): void {
const target = event.target as HTMLSelectElement;

if (target && target.value) {
  console.log('Selected Nationality Code:', target.value);
  this.personalUser.patchValue({ nationality: target.value });
}
}

getCountryNameByCode(code: string): string {
const country = this.countries.find(c => c.code === code);
return country ? country.name : 'Desconocido';
}

getCountryName(code: string): string {
const country = this.countries.find(c => c.code === code);
return country ? country.name : 'Desconocido';
}

onDpiSelected(): void {
console.log('helloMoto');
const nationalityCode = this.mapNationalityToCode('Guatemala');
const idType = this.personalUser.get('id_type')?.value;
console.log('ID Type:', idType);

if (idType === '1') {
  console.log('got down into the rabbit hole')
  this.personalUser.patchValue({ nationality: 'GT' });
  this.personalUser.get('nationality')?.disable();
  this.cdr.detectChanges();
  console.log('Nationality set to:', nationalityCode);
} 
else {
  console.log("some didn'go as expected");
  this.personalUser.get('nationality')?.enable();
  this.cdr.detectChanges();
}
}

onPassportSelected(): void {
console.log('Reverting changes for passport');
const nationality = this.personalUser.get('nationality');

if(this.numSolicitants === 0){
  console.log("nope, can't enable you");
} else {
  nationality?.enable();  // Enable the field
  console.log('not main applicant, all good');
  }
this.cdr.detectChanges();  // Detect changes to update the view
}

}