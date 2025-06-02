import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { User } from 'src/app/interface/usuario/usuario';
import { UserService } from 'src/app/services/user.service';


@Component({
  selector: 'app-user-create',
  styleUrls: ['./user-create.component.scss'],
  templateUrl: './user-create.component.html',
})
export class UserCreateComponent implements OnInit {
  isValid: boolean = false;
  internalUserForm!: FormGroup;  
  internalUser!: User;

  constructor(
    private formBuilder: FormBuilder,
    private srvUser: UserService
  ) {}

  ngOnInit(): void {
    this.internalUserForm = this.formBuilder.group({
      firstName: ['', Validators.required],
      middleName: [''],
      lastName:  ['', Validators.required],
      lastNameSec: [''],
      marriedName: [''],
      anotherName: [''],
      nit: ['', Validators.required],
      email: ['', Validators.required],
      dpi: ['', Validators.required],
      department: ['', Validators.required],
      renglon: ['', Validators.required]
    });
  }

  addUser() {
    this.internalUserForm.markAllAsTouched();

    if (this.internalUserForm.valid) {
      this.internalUserForm.markAsUntouched();

      this.internalUser = this.internalUserForm.value;      
      this.internalUser.is_staff = true;
      
      this.srvUser.addUser(this.internalUser)
      .subscribe({
        next: ((result: any) => console.log(`Agregado el usuario ${result}`)),
        error: ((x: any) => console.log(x))
      });
    } else {
      console.log(this.internalUser)
    }
  }
}
