import { Component, Input, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from "@angular/forms"

import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmar, ModalSimple, Toast } from 'src/app/models/swal.config';
import { UsuarioGroups } from 'src/app/models/db-models/DB-models.model';

@Component({
  selector: 'app-modal-asignar-usuario',
  templateUrl: './modal-asignar-usuario.component.html',
  styleUrl: './modal-asignar-usuario.component.css'
})
export class ModalAsignarUsuarioComponent {
  

  form: FormGroup;
  formSubmitted = false;
  edit: boolean = false;
  @Input() usuarios?: UsuarioGroups[];
  @Input() folio_id?: string;
  @Input() rol_id?: number;
  @Input() direccion_id?: number;
  @Input() id_usuario_actual?: number;
  cargandoPreview: boolean = true;
  generandoFormato: boolean = false;
  formatoHtml?: string;

  constructor(public modal: NgbActiveModal, private requestService: RequestService, private fb: FormBuilder, private modalService: NgbModal) {
    
    this.form = this.fb.group({
      usuario_asignado: ['', Validators.required]
    });
  }

  ngOnInit() {
    if(this.usuarios && this.folio_id && this.rol_id && this.direccion_id && this.id_usuario_actual){

    }else{
      ModalSimple.fire({
        text:'No se inicializó este modal correctamente.',
        icon: 'error'
      }).then(result => {
        this.modal.close()
      })
    }

    if (this.usuarios) {
      this.edit = true;
    }
  }

  asignarUsuario(){
    console.log('ASIGNANDO');
    console.log(this.form.value.usuario_asignado);
    let nueva_asignacion = {
      folio_id: this.folio_id,
      usuario_id: this.form.value.usuario_asignado,
      rol_id: this.rol_id,
      direccion_id: this.direccion_id,
      id_usuario_asigno: this.id_usuario_actual
    }

    this.formSubmitted = true;

    this.requestService.postAsignacion(nueva_asignacion).subscribe({
      next: response => {
        Toast.fire({
          text: 'Se asignó el usuario exitosamente.'
        })
        this.modal.close()
      },
      error: error => {
        Toast.fire({
          text: 'Ocurrió un error al asignar el usuario.',
          icon:'error'
        })
        this.modal.dismiss()
      }
    })
  }
}
