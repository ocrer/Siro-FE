import { ChangeDetectorRef, Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { forkJoin, of, switchMap } from 'rxjs';
import { User } from 'src/app/interface/usuario/usuario';
import { Toast } from 'src/app/models/swal.config';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-user-form',
  styleUrls: ['user-form.component.scss'],
  templateUrl: './user-form.component.html',
})
export class UserFormComponent implements OnInit {
  @Output() actionCompleted = new EventEmitter<string>();

  private initialFormValues: any = {};
  private confirmationCallback: (() => void) | null = null;
  source: Array<any> = [];
  destination: Array<any> = [];
  updatedSource: Array<any> = [];
  userGroups: Array<any> = [];
  listaGrupos: any[] = [];  
  direcciones: any[] = [];
  renglones: any[] = [];
  showMessage: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';
  userId: any;
  isLoading: boolean = false;
  
  permissions: any[] = [
    {id: 3, description: 'Crear trámite'},
    {id: 4, description: 'Crear nuevo proceso'},
  ];

  permissionsSelected: any[] = [
    {id: 1, description: 'Consulta trámites'},
    {id: 2, description: 'Crear solicitud trámites'},
  ];

  trays: any[] = [
    {id: 3, description: '01 Creación de usuario'},
    {id: 3, description: '02 Creación de sociedad'},
  ];

  traysSelected: any[] = [
    {id: 1, description: 'Creación de usuario'},
    {id: 2, description: 'Creación de regente'},
  ];

  userForm!: FormGroup;
  internalUser!: User;

  constructor(
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<UserFormComponent>,
    private formBuilder: FormBuilder,
    private userService: UserService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.cdr = cdr;
    this.userForm = this.formBuilder.group({
      primer_nombre: ['', Validators.required],
      segundo_nombre: [''],
      primer_apellido:  ['', Validators.required],
      segundo_apellido: [''],
      apellido_casada: [''],
      otros_nombres: [''],
      nit: ['', Validators.required],
      email: ['', Validators.required],
      dpi: ['', Validators.required],
      direccion: ['',],
      renglon: ['0',],
      // password: ['Guatemala2024', Validators.required],
      customListboxControl: [[], Validators.required],
      groups: [[]]
    });
  }

  async ngOnInit(): Promise<void> {
    this.isLoading = true;
    try {
      if (this.data && this.data.user) {
        this.userId = this.data.user.id;
        await Promise.all([
          this.loadAuthGroups(),
          this.loadRenglones(),
          this.loadDirecciones(),
        ]);
        this.initForm();
        await this.initializeGroupSelection();
        this.populateInternalForm(this.data.user);
      } else {
        await Promise.all([
          this.loadAuthGroups(),
          this.loadRenglones(),
          this.loadDirecciones(),
        ]);
        this.initForm();
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      this.isLoading = false;
    }
  }

  initForm() {
    this.initInternalForm();
    if (this.data.user) this.populateInternalForm(this.data.user);
}

  initInternalForm(){
    this.userForm = this.formBuilder.group({
      primer_nombre: ['', Validators.required],
      segundo_nombre: [''],
      primer_apellido:  ['', Validators.required],
      segundo_apellido: [''],
      apellido_casada: [''],
      otros_nombres: [''],
      nit: ['', Validators.required],
      email: ['', Validators.required],
      dpi: ['', Validators.required],
      direccion: ['', Validators.required],
      renglon: [1],
      // password: ['Guatemala2024', Validators.required],
      customListboxControl: [[], Validators.required],
      groups: [[]]
    });
  }

  populateInternalForm(userData: any) {
    this.isLoading = true;
    this.userForm.patchValue({
      primer_nombre: userData.primer_nombre,
      segundo_nombre: userData.segundo_nombre,
      primer_apellido:  userData.primer_apellido,
      segundo_apellido: userData.segundo_apellido,
      apellido_casada: userData.apellido_casada,
      otros_nombres: userData.otros_nombres,
      nit: userData.nit,
      email: userData.email,
      dpi: userData.dpi,
      direccion: userData.direccion_id,
      renglon: userData.renglon_id,
      
    });

    this.initialFormValues = this.userForm.getRawValue();
    this.isLoading = false;
  }

  loadDirecciones() {
    this.userService.getDireccionesUsuario().subscribe({
      next: (data) => {
        this.direcciones = data; 
        console.log('this.direcciones:', this.direcciones);
      },
      error: (error) => console.error(error)
    });
  }

  loadRenglones() {
    this.userService.getRenglones().subscribe({
      next: (data) => {
        this.renglones = data; 
        console.log('this.renglones:', this.renglones);
      },
      error: (error) => console.error(error)
    });
  }

  loadAuthGroups() {
    this.userService.getAuthGroups().subscribe({
      next: (data) => {
        this.listaGrupos = data.map((item: { id: any; name: any; }) => ({
          _id: item.id,
          _name: item.name
        }));
        this.source = [...this.listaGrupos];
        console.log('this.source:', this.source);
      },
      error: (e) => console.error(e)
    });
  }

  onDireccionChange(event: Event): void {
    const element = event.target as HTMLSelectElement;
    const id = parseInt(element.value, 10);
    if (!isNaN(id)) {
      this.userForm.get('direccion')?.setValue(id);
    } else {
      this.userForm.get('direccion')?.setValue(null); // or handle as necessary
    }
    console.log('Made it up here:', id);
  }

  onClickGuardar() {
    const groupIds = this.destination.map(group => group._id);
    this.userForm.get('groups')?.setValue(groupIds);
    console.log('Group IDs set to form:', groupIds);
  
    if (this.data && this.data.user) {
      if (this.data.type === 'IN') {
        if (window.confirm('¿Está seguro que desea modificar este usuario?')) {
          this.userId = this.data.user.id;
          this.editUser(this.userId); // Call edit method with confirmation
        }
      }
    } else {
      if (window.confirm('¿Está seguro que desea agregar este usuario?')) {
        this.addUser(); // Call add method with confirmation
      }
    }
  }  

  addUser() {
    this.userForm.markAllAsTouched();

    if (this.userForm.valid) {
      this.userForm.markAsUntouched();

      this.internalUser = this.userForm.value;
      this.internalUser.is_staff = true;
      this.internalUser.password = 'Guatemala2024';
    }
    console.log(this.internalUser)
    this.userService.postInternalUser(this.internalUser).pipe(
      switchMap(userResponse => {
        console.log('este mensaje es el bueno', userResponse)
        const userId = userResponse.id;
        const userProfileData = extractUserProfileData(this.internalUser, userId);
        return this.userService.postUserProfile(userProfileData).pipe(
          switchMap(() => {
            const accountTypeData = extractAccountTypeData(userId);
            return this.userService.postAccountType(accountTypeData);
          }),
        );
      }),
    ).subscribe({
      next: finalResponse => {
        console.log(`Succeeded to post data: ${finalResponse}`);
        this.showSuccessMessage('Usuario creado exitosamente.');
        this.userForm.reset();
        //this.userForm.controls['password'].setValue('Guatemala2024');
        this.actionCompleted.emit('completed');
        Toast.fire({
          icon: 'success',
          title: 'Usuario creado exitosamente.'
        });
        this.dialogRef.close(); // Cerrar el componente
             },
      error: error => {
        console.error(`Error: ${error}`);
        this.errorMessage = 'Error al crear el usuario.';
      }
    });

    function extractAccountTypeData(userId: number) {
      return {
        tipo_cuenta: 'IN',
        status: 'P',
        customUser: userId, //this is how fk is called in db as also in relevant model
      };
    }
    
    function extractUserProfileData(fullData: any, userId: number) {
      return {
        user_id: userId,
        primer_nombre: fullData.primer_nombre,
        segundo_nombre: fullData.segundo_nombre,
        otros_nombres: fullData.otros_nombres,
        primer_apellido: fullData.primer_apellido,
        segundo_apellido: fullData.segundo_apellido,
        apellido_casada: fullData.apellido_casada,
        nit: fullData.nit,
        tipo_cuenta: fullData.tipo_cuenta
      };
    }
  }

  editUser(internalUserID: number) {
    console.log('custom_user_id: ', internalUserID);
    this.userForm.markAllAsTouched();
  
    if (this.userForm.valid) {
      const currentFormValues = this.userForm.getRawValue();
      const modifiedFields = this.getModifiedFields();

      // Ensure required fields are present in the payload
      const requiredFields = ['dpi', 'primer_nombre', 'segundo_nombre', 'primer_apellido', 'segundo_apellido', 'email'];
      requiredFields.forEach(field => {
          if (!modifiedFields[field]) {
              modifiedFields[field] = this.initialFormValues[field];
          }
      });

      // Patch request for CustomUser data
      const customUserFields = ['email', 'dpi', 'passport', 'nit', 'groups'];
      const customUserUpdates = customUserFields.reduce((acc, field) => {
          if (modifiedFields[field]) acc[field] = modifiedFields[field];
          return acc;
      }, {});
  
      // Patch request for UserProfile data
      const userProfileFields = ['primer_nombre', 'segundo_nombre', 'otros_nombres', 'primer_apellido', 'segundo_apellido', 'apellido_casada', 'nit'];
      const userProfileUpdates = userProfileFields.reduce((acc, field) => {
        if (modifiedFields[field]) acc[field] = modifiedFields[field];
        return acc;
      }, {});
  
      // Patch request for InternalUser data
      const internalUserFields = ['direccion', 'renglon'];
      const internalUserUpdates = internalUserFields.reduce((acc, field) => {
        if (modifiedFields[field]) acc[field] = modifiedFields[field];
        return acc;
      }, {});
  
      // Logging all updates
      console.log('CustomUser updates:', customUserUpdates);
      console.log('UserProfile updates:', userProfileUpdates);
      console.log('InternalUser updates:', internalUserUpdates);
  
      // Making patch requests
      const customUserPatch = Object.keys(customUserUpdates).length > 0 ? this.userService.patchCustomUser(internalUserID, customUserUpdates) : of(null);
      const userProfilePatch = Object.keys(userProfileUpdates).length > 0 ? this.userService.patchUserProfileById(internalUserID, userProfileUpdates) : of(null);
      const internalUserPatch = Object.keys(internalUserUpdates).length > 0 ? this.userService.patchInternalUserById(internalUserID, internalUserUpdates) : of(null);
  
      forkJoin([customUserPatch, userProfilePatch, internalUserPatch]).subscribe({
        next: finalResponse => {
          console.log(`Succeeded to post data: ${finalResponse}`);
          this.showSuccessMessage('Información de usuario ha sido modificada.');
          this.userForm.reset();
          this.actionCompleted.emit('completed');
          Toast.fire({
            icon: 'success',
            title: 'Información del usuario ha sido modificada.'
          });
          this.dialogRef.close(); // Close the component
        },
        error: error => {
          console.error(`Error: ${error}`);
          this.errorMessage = 'Error al modificar la información del usuario.';
        }
      });
    }
  }
  

  getModifiedFields(): any {
    const currentFormValues = this.userForm.getRawValue();
    const modifiedFields: any = {};
  
    Object.keys(currentFormValues).forEach(key => {
      if (currentFormValues[key] !== this.initialFormValues[key]) {
        modifiedFields[key] = currentFormValues[key];
      }
    });
  
    return modifiedFields;
  }
  
  
  onClose() {
   this.dialogRef.close();
  }
  showSuccessMessage(message: string) {
    this.successMessage = message;
    this.showMessage = true;
    setTimeout(() => {
      this.showMessage = false;
    }, 3000);
  }

  // onDestinationChange(newDestination: Array<any>) {
  //   this.destination = newDestination;
  //   this.userForm.get('customListboxControl')?.setValue(newDestination);
  //   console.log('Destination Changed:', newDestination);
  //   console.log('this.destination:', this.destination);
  // }

  // initializeGroupSelection() {
  //   if (this.userId) {
  //     this.userService.getInternalUser(this.userId).subscribe({
  //       next: (userData) => {
  //         console.log('mensaje chingon ',userData)
  //         this.userGroups = userData.groups.map((group: any) => ({
  //           group_id: group,
  //           group_name: this.listaGrupos.find((item: any) => item._id === group)?._name
  //         }));
  //         this.adjustSourceAndDestination(this.userGroups);
  //       },
  //       error: (error) => console.error(`Error fetching user groups: ${error}`),
  //     });
  //   } else {
  //     console.log('User data is undefined or incomplete');
  //   }
  // }
  
  // adjustSourceAndDestination(userGroupIds: any[]) {
  //   if (!Array.isArray(userGroupIds)) {
  //     console.error('Expected userGroupIds to be an array, received:', userGroupIds);
  //     return;
  //   }
  
  //   const linkedIds = new Set(userGroupIds.map((group: any) => group.group_id));
  
  //   this.destination = userGroupIds.filter((group: any) => linkedIds.has(group.group_id))
  //     .map((group: any) => ({
  //       _id: group.group_id,
  //       _name: group.group_name
  //     }));
  
  //   this.source = this.listaGrupos.filter((item: any) => !linkedIds.has(item._id));
  //   this.userForm.get('customListboxControl')?.setValue(this.destination.map(group => group._id));
  //   this.cdr.detectChanges();
  
  //   console.log(`destination: ${JSON.stringify(this.destination)}`);
  //   console.log(`source: ${JSON.stringify(this.source)}`);
  // }

  
  onDestinationChange(newDestination: Array<any>) {
    // this.destination = newDestination;
    this.destination = [...newDestination];

    // this.userForm.get('customListboxControl')?.setValue(newDestination.map(group => group._id));
    this.userForm.get('customListboxControl')?.setValue([...this.destination.map(group => group._id)]);
    console.log('Destination Changed:', newDestination);
  }  

  initializeGroupSelection() {
    if (this.userId) {
      this.userService.getInternalUser(this.userId).subscribe({
        next: (userData) => {
          console.log('User data fetched:', userData); // Check the fetched data
          this.userGroups = userData.groups.map((group: any) => ({
            group_id: group,
            group_name: this.listaGrupos.find((item: any) => item._id === group)?._name
          }));
          this.adjustSourceAndDestination(this.userGroups);
        },
        error: (error) => console.error(`Error fetching user groups: ${error}`),
      });
    } else {
      console.log('User data is undefined or incomplete');
    }
  }
  
  adjustSourceAndDestination(userGroupIds: any[]) {
    if (!Array.isArray(userGroupIds)) {
      console.error('Expected userGroupIds to be an array, received:', userGroupIds);
      return;
    }
  console.log(userGroupIds);
    const linkedIds = new Set(userGroupIds.map((group: any) => group.group_id));
  
    // Fill destination with user's groups
    this.destination = this.listaGrupos.filter(item => linkedIds.has(item._id));
  
    // Fill source with remaining groups
    this.source = this.listaGrupos.filter(item => !linkedIds.has(item._id));
  
    // Update the form control value
    this.userForm.get('customListboxControl')?.setValue(this.destination.map(group => group._id));
  
    // Detect changes to update the view
    this.cdr.detectChanges();
  
    console.log(`destination: ${JSON.stringify(this.destination)}`);
    console.log(`source: ${JSON.stringify(this.source)}`);
  }
  
  

  checkInvalidControls() {
    const invalidControls: {name: any, value:any}[] = [];
    const controls = this.userForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalidControls.push({name: name, value: controls[name].value});
      }
    }
    console.log('Invalid Controls:', invalidControls);
    return invalidControls;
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
