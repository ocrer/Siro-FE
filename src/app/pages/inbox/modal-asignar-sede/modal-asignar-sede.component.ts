import { Component, Input, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from "@angular/forms"

import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmar, ModalSimple, Toast } from 'src/app/models/swal.config';
import { UsuarioGroups } from 'src/app/models/db-models/DB-models.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-modal-asignar-sede',
  templateUrl: './modal-asignar-sede.component.html',
  styleUrl: './modal-asignar-sede.component.css'
})
export class ModalAsignarSedeComponent {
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

  sedes: any[] = [];
  usuariosForm: UsuarioGroups[] = [];

  constructor(public modal: NgbActiveModal, private requestService: RequestService, private fb: FormBuilder, private modalService: NgbModal) {

    this.form = this.fb.group({
      usuario_asignado: ['', Validators.required],
      sede: [null, Validators.required]
    });

    this.form.get("sede")?.valueChanges.subscribe(selectedValue => {//cuando se selecciona una sede
      //buscar usuarios que estén en esta sede
      this.usuariosForm = this.usuarios!.filter(u => u.group_ids?.includes(parseInt(selectedValue)))
      console.log(this.usuariosForm)

      //actualizar form según encontrados
      if (this.usuariosForm.length > 0) {
        this.form.patchValue({
          usuario_asignado: this.usuariosForm[0].id
        })
      } else {
        this.form.patchValue({
          usuario_asignado: null
        })
      }
    });
  }

  ngOnInit() {
    if (this.usuarios && this.folio_id && this.rol_id && this.direccion_id && this.id_usuario_actual) {
      this.requestService.getAuthGroup().subscribe({
        next: response => {
          this.sedes = response.filter(r => r.id >= 12 && r.id <= 18);
        },
        error: error => {
          ModalSimple.fire({
            text: 'Fallo en la comunicación con el servidor.',
            icon: 'error'
          }).then(result => {
            this.modal.close()
          })
        }
      })

    } else {
      ModalSimple.fire({
        text: 'No se inicializó este modal correctamente.',
        icon: 'error'
      }).then(result => {
        this.modal.close()
      })
    }

    if (this.usuarios) {
      this.edit = true;
    }
  }

  asignarUsuario() {
    let nueva_asignacion = {
      folio_id: this.folio_id,
      usuario_id: this.form.value.usuario_asignado,
      rol_id: this.rol_id,
      direccion_id: this.direccion_id,
      id_usuario_asigno: this.id_usuario_actual
    }

    this.formSubmitted = true;
    forkJoin([
      this.requestService.putFolio(this.folio_id!, { sede_asignada: this.form.value.sede }),
      this.requestService.postAsignacion(nueva_asignacion)
    ]).subscribe({
      next: response => {
        console.log(response);
        
        Toast.fire({
          text: 'Se asignó el usuario y sede exitosamente.'
        })
        this.modal.close()
      },
      error: error => {
        Toast.fire({
          text: 'Ocurrió un error al asignar el usuario y sede.',
          icon: 'error'
        })
        this.modal.dismiss()
      }
    })
  }
}
