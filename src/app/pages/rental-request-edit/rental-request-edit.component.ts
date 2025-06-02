import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EMPTY, Observable, forkJoin, map, switchMap } from 'rxjs';
import { FileUploadComponent } from 'src/app/components/file-upload/file-upload.component';
import { FileStorage, Folio, FolioForm, RateAmount, Referencia, DocumentType, FileStorageForm, RateAmountForm, ReferenciaForm } from 'src/app/models/db-models/DB-models.model';
import { Department, EthnicGroup, Municipality, Rate, ReferencePerson } from 'src/app/models/departments';
import { AuthService } from 'src/app/services/auth.service';
import { FileUploadService } from 'src/app/services/file-upload.service';
import { RequestService } from 'src/app/services/request.service';
import { UserService } from 'src/app/services/user.service';
import { LimitRental } from '../../models/fines.model';
import { Solicitant } from '../../models/rentalrequest';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalConfirmar, ModalEliminar, ModalSimple, Toast } from 'src/app/models/swal.config';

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

@Component({
  selector: 'app-rental-request-edit',
  templateUrl: './rental-request-edit.component.html',
  styleUrl: './rental-request-edit.component.css'
})
export class RentalRequestEditComponent {
  formSubmitted = false;
  loading = false;
  rate: any;
  form: FormGroup;
  personalUser: FormGroup;
  enquiryArea: FormGroup;
  limitRate: FormGroup;
  ethnicForm: FormGroup;
  references: FormGroup;
  formArchivos: FormGroup;

  fileForm?: File;
  blobForm?: Blob;
  fileName: string | null = null;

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

  cargandoSolicitud: boolean = false;
  solicitudCargada?: Folio;
  ratesGuardados: { id: number, rate: Rate, amount: number }[] = [];
  referenciasGuardados: Referencia[] = [];
  documentosGuardados: FileStorage[] = [];

  tiposDoc: DocumentType[] = [];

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
    private route: ActivatedRoute,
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
      address_avenue: ['', Validators.nullValidator],
      no_apto: ['', Validators.nullValidator],
      zone: ['', Validators.nullValidator],
      colonia: ['', Validators.nullValidator],
      finca: ['', Validators.nullValidator],
      department_residence: ['', Validators.nullValidator],
      residence_municipality: ['', Validators.nullValidator],
    }, {
      validators: [validateDPIAndNit(), nitNotRequiredIfForeignOrNotInGuatemala(), validatePassportAndNit()]
    }
    );

    this.enquiryArea = this.fb.group({
      enquiry_date: ['', Validators.required],
      address_avenue: ['', Validators.required],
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
      meassureRate: ['', Validators.required],

    });

    this.ethnicForm = this.fb.group({
      ethnic_group: ['', Validators.required]
    });

    this.references = this.fb.group({
      full_name: ['', Validators.required],
      telephone_reference: ['', Validators.required],
      type: ['P', Validators.required]
    });

    this.formArchivos = fb.group({
      archivo: ['', Validators.required],
      nombre_archivo: ['', Validators.required],
      document_type: ['', Validators.required]
    })

    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.user = data;
      },
      error: (error) => console.error(error)
    })
  }

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {
      const idSolicitud = params['folio_id'];
      if (idSolicitud) {



        this.cargandoSolicitud = true;
        forkJoin({
          countries: this.requestService.getCountries(),
          departments: this.requestService.getDepartments(),
          municipalities: this.requestService.getMunicipalities(),
          ethnics: this.requestService.getEthnics(),
          rates: this.requestService.getRates(),
          folioDetalle: this.requestService.getFolioDetalle(idSolicitud),
          tiposDocs: this.requestService.getDocumentTypes()
        }).subscribe({
          next: (response) => {
            this.countries = response.countries;
            this.departments = response.departments;
            this.municipalities = response.municipalities;
            this.lstEthnicGroups = response.ethnics;
            this.lstRates = response.rates;
            this.solicitudCargada = response.folioDetalle;
            this.tiposDoc = response.tiposDocs;
            this.tiposDoc = this.tiposDoc.filter(tipo => tipo.id <= 12)

            this.setForm();

            Toast.fire({
              text: 'La solicitud fue cargada exitosamente.',
              icon: 'success'
            })

            if (this.solicitudCargada?.user_id != this.user.id) {//chequeando si el usuario logueado creó la solicitud
              ModalConfirmar.fire({
                text: 'No es el propietario de esta solicitud.',
                icon: 'warning'
              }).then(result => {
                this.router.navigate(['inicio'])
              })
            } else if (this.solicitudCargada?.status_detalle?.visible_rol != 10) {//chequeando si la solicitud está en estado gestionado por el usuario externo
              ModalConfirmar.fire({
                text: 'La solicitud no puede ser editada en este momento.',
                icon: 'info'
              }).then(result => {
                this.router.navigate(['inicio'])
              })
            }

            this.personalUser.patchValue({
              id_type: '1'
            })
            this.getUserData();

          },
          error: (error) => {
            console.log(error);
          }
        });
      }
    });


    this.data = {
      foliod_id: 'some random id',
      user_id: 2,
    }

  //added for bug fixing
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
  this.transformToUppercase(this.limitRate);
  //added for bug fixing ends

  }

  redirectClick(ruta: string, args?: string) {
    if (!args) {
      this.router.navigate([ruta])
    } else {
      this.router.navigate([ruta], { queryParams: { folio_id: args } })
    }
  }

  getUserData() {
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
        else if (data.tipo_cuenta === 'IN') {
          return this.userService.getInternalUser(this.user.id).pipe(
            map(user => ({ type: 'IN', data: user }))
          );
        }
        return EMPTY;
      })
    )
      .subscribe({
        next: response => {
          if (response.type === 'PI') {
            this.extUserPI = response.data;
            this.patchPersonalData();
          } else if (response.type === 'PJ') {
            this.extUserPJ = response.data;
            this.patchCompanyData();
          }
          else if (response.type === 'IN') {
            this.extUserPI = response.data;
            this.patchPersonalData();
          }

          // Map nationality to code and set the select value
          const nationalityCode = this.mapNationalityToCode(response.data.nacionalidad || '');
          if (nationalityCode) {
            this.personalUser.patchValue({ nationality: nationalityCode });
          }

          this.patchDocumentData(this.personalUser.controls['id_type'].value);
          this.cargandoSolicitud = false;

          console.log("Received data:", response);
          console.log('termino carga');
          this.llenarForm()

        },
        error: error => {
          this.cargandoSolicitud = false;
          console.error("Failed to load data", error);
        }
      });
  }

  llenarForm() {
    this.lstMunicipalities = this.municipalities.filter(x => x.departamento == this.solicitudCargada?.solicitante?.department_of_birth_id);
    this.lstMunicipalitiesResidence = this.municipalities.filter(x => x.departamento == this.solicitudCargada?.solicitante_address?.department_residence);

    this.personalUser.patchValue({
      day_of_birth: this.solicitudCargada?.solicitante?.date_of_birth,
      department_of_birth_id: this.solicitudCargada?.solicitante?.department_of_birth_id,
      municipality_of_birth_id: this.solicitudCargada?.solicitante?.municipality_of_birth_id,
      gender: this.solicitudCargada?.solicitante?.gender,
      address_avenue: this.solicitudCargada?.solicitante_address?.avenue,

    })
    this.personalUser.patchValue(this.solicitudCargada?.solicitante_address!)
    this.ethnicForm.patchValue({
      ethnic_group: this.solicitudCargada?.ethnic_id
    })

    this.solicitudCargada?.rates.forEach(rate => {
      if (rate!.rate) {
        this.ratesGuardados.push({ id: rate!.id, rate: rate!.rate, amount: rate!.amount||0 })
      }
    })

    this.referenciasGuardados = this.solicitudCargada?.referencias!
    this.documentosGuardados = this.solicitudCargada?.files!
  }

  guardarFormPersonal() {
    console.log(this.personalUser.value);
    console.log(this.personalUser.getRawValue());
    let form = this.personalUser.getRawValue()

    console.log(this.ethnicForm.value);

    ModalConfirmar.fire({ text: '¿Guardar los datos del solicitante?' }).then(result => {
      if (result.isConfirmed) {
        let solicitanteForm = {
          solicitant_type: form.solicitant_type,
          first_name: form.first_name,
          last_name: form.last_name,
          birth_country: form.country_birth,
          nationality: form.nationality,
          nit: form.nit_number,
          date_of_birth: form.day_of_birth,
          telephone: form.telephone,
          gender: form.gender,
          email: form.email,
          department_of_birth_id: form.department_of_birth_id,
          municipality_of_birth_id: form.municipality_of_birth_id
        }

        let solicitanteAddress = {
          avenue: form.address_avenue,
          no_apto: form.no_apto,
          zone: form.zone,
          colonia: form.colonia,
          finca: form.finca,
          department_residence: form.department_residence,
          residence_municipality: form.residence_municipality
        }

        let ethnicForm: FolioForm = {
          ethnic_id: this.ethnicForm.value.ethnic_group
        }
        this.loading = true;
        forkJoin({
          solicitante: this.requestService.putSolicitant(solicitanteForm, this.solicitudCargada!.solicitante!.id),
          address: this.requestService.putAddress(solicitanteAddress, this.solicitudCargada!.solicitante_address!.id),
          folio: this.requestService.putFolio(this.solicitudCargada!.id, ethnicForm)
        }).subscribe({
          next: response => {
            this.loading = false;
            ModalSimple.fire({text: 'Se guardaron los datos exitosamente.'})
          },
          error: error => {
            this.loading = false;
            ModalSimple.fire({text: 'Ocurrió un error al guardar los datos.', icon: 'error'})
          }
        })
      }
    })
  }

  onFileChange(event: any) {
    this.fileForm = event.target.files[0];//recibe el archivo cargado

    if (this.fileForm) {//si se cargó un archivo

      this.fileName = this.fileForm.name;
      const reader = new FileReader();
      reader.onload = () => {

        this.blobForm = new Blob([reader.result as ArrayBuffer], { type: this.fileForm!.type });
      }
      reader.readAsArrayBuffer(this.fileForm);

    } else {
      this.blobForm = undefined;
    }

    this.formArchivos.patchValue({
      nombre_archivo: this.fileForm?.name
    })
  }

  abrirDocumento(doc: FileStorage) {
    let url = this.requestService.linkDocumento(doc)
    console.log(url);

    window.open(url, '_blank');
  }

  guardarDocumento() {

    ModalConfirmar.fire({ text: '¿Guardar el documento cargado?' }).then(result => {
      if (result.isConfirmed) {
        this.loading = true;
        this.fileUploadService.uploadFile(this.fileForm!, this.formArchivos.value.document_type, this.solicitudCargada!.id, this.user.id).subscribe({
          next: response => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'success',
              text: 'Se guardó el documento exitosamente.'
            }).then(result => {
              this.formArchivos.reset()
              this.documentosGuardados.push(response)
            })
          },
          error: error => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'error',
              text: 'Ocurrió un error al guardar el documento.'
            })
          }
        })
      }
    })

  }

  eliminarDocumento(doc: FileStorage) {
    ModalEliminar.fire({
      text: '¿Eliminar este documento?'
    }).then(result => {
      if (result.isConfirmed) {
        this.loading = true
        let nuevo: FileStorageForm = {
          eliminado: true
        }

        this.requestService.eliminarDocumento(doc.id).subscribe({
          next: response => {
            this.loading = false

            ModalSimple.fire({ text: 'Se eliminó el documento exitosamente' })
            let i = this.documentosGuardados.findIndex(d => d.id == doc.id)
            this.documentosGuardados = this.documentosGuardados.splice(i, 1)//removiendo de la lista
          },
          error: error => {
            this.loading = false
            Toast.fire({ text: 'Ocurrió un error al eliminar el documento', icon: 'error' })
          }
        })
      }
    })
  }

  getTipoDoc(id: string): string {
    let id_t = parseInt(id);
    return this.tiposDoc.find(t => t.id == id_t)?.document_type || 'N/A'
  }

  guardarRate() {
    console.log(this.limitRate.value);
    console.log(this.solicitudCargada?.solicitante_address!.id);

    ModalConfirmar.fire({ text: '¿Guardar el límite y monto de arrendamiento?' }).then(result => {
      if (result.isConfirmed) {
        let rate: RateAmountForm = {
          address: this.solicitudCargada?.solicitante_address!.id,
          folio: this.solicitudCargada?.id,
          rate_amount: this.limitRate.value.limitFine.id
        }
        this.loading = true;
        this.requestService.postRate(rate).subscribe({
          next: response => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'success',
              text: 'Se guardó el límite y monto de arrendamiento.'
            }).then(result => {

              console.log(response);
              let tipoLimite = this.lstRatesFilter.find(l => l.id == this.limitRate.value.limitFine.id)
              this.ratesGuardados.push({ id: response.id, rate: tipoLimite!, amount: response.amount! })
              this.limitRate.reset()
            })
          },
          error: error => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'error',
              text: 'Ocurrió un error al guardar el límite y monto de arrendamiento.'
            })
          }
        })
      }
    })
  }

  eliminarRate(id: number) {
    ModalEliminar.fire({ text: '¿Eliminar este límite y monto de arrendamiento?' }).then(result => {
      if (result.isConfirmed) {
        let rate: RateAmountForm = {
          eliminado: true
        }
        this.loading = true;
        this.requestService.putRate(rate, id).subscribe({
          next: response => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'success',
              text: 'Se eliminó el límite y monto de arrendamiento.'
            }).then(result => {
              this.limitRate.reset()

              let i = this.ratesGuardados.findIndex(d => d.id == id)
              this.ratesGuardados = this.ratesGuardados.splice(i, 1)
            })
          },
          error: error => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'error',
              text: 'Ocurrió un error al eliminar el límite y monto de arrendamiento.'
            })
          }
        })
      }
    })
  }

  guardarReferencia() {
    ModalConfirmar.fire({ text: '¿Guardar la referencia nueva?' }).then(result => {
      if (result.isConfirmed) {
        console.log(this.references.value);
        let nueva: ReferenciaForm = {
          full_name: this.references.value.full_name,
          telephone: this.references.value.telephone_reference,
          folio: this.solicitudCargada!.id,
          type: this.references.value.type
        }
        this.loading = true;
        this.requestService.postReference(nueva).subscribe({
          next: response => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'success',
              text: 'Se guardó el la referencia exitosamente.'
            }).then(result => {
              console.log(response);
              this.referenciasGuardados.push(response)
              this.references.reset();
            })
          },
          error: error => {
            this.loading = false;
            ModalSimple.fire({
              text: 'Ocurrió un error al guardar la referencia.',
              icon: 'error'
            })
          }
        })
      }
    })
  }

  eliminarReferencia(id: number) {
    console.log(id);
    ModalEliminar.fire({ text: '¿Eliminar esta referencia?' }).then(result => {
      if (result.isConfirmed) {
        let nueva: ReferenciaForm = {
          eliminado: true
        }
        this.loading = true;
        this.requestService.putReference(nueva, id).subscribe({
          next: response => {
            this.loading = false;
            ModalSimple.fire({
              icon: 'success',
              text: 'Se eliminó la referencia exitosamente.'
            }).then(result => {
              let i = this.referenciasGuardados.findIndex(d => d.id == id);
              if (i !== -1) {
                this.referenciasGuardados.splice(i, 1);
              }
            })
          },
          error: error => {
            this.loading = false;
            ModalSimple.fire({
              text: 'Ocurrió un error al eliminar la referencia.',
              icon: 'error'
            })
          }
        })
      }
    })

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

  setTypeDocument(args: any) {
    const typeDocument: number = args.target.value;
    console.log(`typeDocument: ${typeDocument}`);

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
        id_type: '1',
        dpi_number: this.user.dpi || '',
        nit_number: this.user.nit || '',
      })
    } else if (id_type == 2) {
      this.personalUser.patchValue({
        id_type: '2',
        passport_number: this.user.passport || '',
        nit_number: this.user.nit || '',
      });
    }
    if (id_type == 2) {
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


  addLimitRate() {
    this.limitRate.markAllAsTouched();

    if (!this.limitRate.valid) return;

    this.loading = true;
    const selectedRate = this.limitRate.controls['limitFine'].value;
    console.log('selectedRate :', selectedRate);

    // Asegurarse de que matchedRate no es undefined
    const matchedRate = this.lstRates.find(x => x.id === selectedRate.id);
    console.log('Matched Rate:', matchedRate);

    if (!matchedRate) {
      console.error('No se encontró la tarifa seleccionada.');
      this.loading = false;
      return; // Salir de la función si no se encuentra una tarifa válida
    }

    const rateValue = {
      id: selectedRate.id,
      meassure: this.limitRate.controls['meassureRate'].value,
      type: this.limitRate.controls['typeRate'].value,
      rate: matchedRate.rate, // Estos valores ya no serán undefined
      limit_rate: matchedRate.limit_rate,
    };

    this.limitRentals = [...this.limitRentals, rateValue];
    console.log('this.limitRentals:', this.limitRentals);
    this.isLimitRateValid = true;

    this.limitRate.markAsUntouched();
    this.limitRate.reset();
    this.loading = false;
  }

  addReference() {
    this.references.markAllAsTouched();

    if (!this.references.valid) return;

    this.lstReferences.push({
      full_name: this.references.controls['full_name'].value,
      telephone_reference: this.references.controls['telephone_reference'].value,
      type: this.references.controls['type'].value
    });

    this.references.markAsUntouched();
    this.references.reset();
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
        this.data = { ...this.data, folio_id: response.id, user_id: this.user.id };
        const folioId = response.id; // Adjust based on the response structure
        this.fileUploadComponent.postFile(folioId, this.user.id);
        console.log('Folio created successfully:', response);
        // this.fileUploadComponent.uploadAllFile(folioId, this.user.id);
        // Create associated data
        const createRequests: Observable<any>[] = [];
        // Prepare solicitants data
        const solicitantsData = this.lstSolicitants.map(solicitant => ({
          solicitant_type: this.solicitantType,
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

        // Inicializa un arreglo para almacenar las solicitudes de creación de direcciones y solicitantes
        interface AddressResponse {
          id: number;
          street: string;
          city: string;
        }

        let addressRequests: Observable<AddressResponse>[] = [];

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

        // Espera a que todas las direcciones sean creadas antes de crear tasas
        forkJoin(addressRequests).subscribe(addressResponses => {
          console.log('All addresses have been created:', addressResponses);

          // Ahora crea las tasas
          let ratesData = this.limitRentals.map(rate => {
            console.log('Individual rate object:', rate); // Esto te mostrará cada objeto 'rate' individualmente
            return {
              date_rate: this.enquiryArea.controls['enquiry_date'].value,
              rate_amount: rate.id, // Asegúrate de ajustar esto si 'id' no es la propiedad correcta
              folio: folioId,
              address: addressResponses[0].id, // Asumiendo que esto es un número
              amount: rate.meassure
            };
          });
          console.log('Rates Data to be sent:', ratesData);

          ratesData.forEach(rateData => {
            createRequests.push(this.requestService.postRate(rateData));
          });

          // Finalmente, ejecuta todas las solicitudes de tasas y referencias
          forkJoin(createRequests).subscribe({
            next: () => {
              console.log('All data created successfully')
              this.loading = false;
            },
            error: error => console.error('Error creating data:', error)
          });
        });
        // Prepare references data
        const referencesData = this.lstReferences.map(reference => ({
          full_name: reference.full_name,
          telephone: reference.telephone_reference,
          type: reference.type,
          folio: folioId
        }));

        // Create references
        referencesData.forEach(referenceData => {
          createRequests.push(this.requestService.postReference(referenceData));
        });

        // Execute all create requests
        forkJoin(createRequests).subscribe({
          next: (response) => {
            console.log(response);
            console.log('Associated data saved successfully');
          },
          error: (error) => {
            this.loading = false;
            console.error('Error saving associated data:', error);
          }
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

  getMaxDateFor18Plus(): string {
    const today = new Date();
    const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());

    // Format the date as 'YYYY-MM-DD' for the date input
    return maxDate.toISOString().split('T')[0];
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

  // manualUploadTest() {
  //   console.log('Testing file upload with current files:', this.files);
  //   // this.fileUploadComponent.uploadFile('ba4a45f7-d37b-42fc-bb64-ad2c8eb3bc31', this.user.id);
  //   this.fileUploadComponent.postFile('ba4a45f7-d37b-42fc-bb64-ad2c8eb3bc31', this.user.id);
  // }
}
