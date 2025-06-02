import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class MatchPasswordService {

  MatchPassword(password: string, confirmPassword: string): (formGroup: FormGroup) => boolean {
    return (formGroup: FormGroup) => {
      const passwordControl = formGroup.controls[password];
      const confirmPasswordControl = formGroup.controls[confirmPassword];

      if (!passwordControl || !confirmPasswordControl) {
        return false;
      }

      if (
        confirmPasswordControl.errors && 
        !confirmPasswordControl.errors['passwordMismatch']
      ) {
        return false;
      }

      if (passwordControl.value !== confirmPasswordControl.value) {
        confirmPasswordControl.setErrors({ passwordMismatch: true });
      } else {
        confirmPasswordControl.setErrors(null);
      }

      return true;
    }
   }
}
