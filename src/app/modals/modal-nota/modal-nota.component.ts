import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { createSpinner, showSpinner, hideSpinner } from '@syncfusion/ej2-angular-popups';

import { SeguimientoForm, SolicitudJoin } from 'src/app/models/db-models/DB-models.model';
import { RequestService } from 'src/app/services/request.service';
import { ModalConfirmarComponent } from '../modal-confirmar/modal-confirmar.component';

@Component({
  selector: 'app-modal-nota',
  templateUrl: './modal-nota.component.html',
  styleUrls: ['./modal-nota.component.css']
})
export class ModalNotaComponent {
  @Input() tramite?: SolicitudJoin;

  form: FormGroup;
  formSubmitted: boolean = false;

  constructor(public modal: NgbActiveModal, private fb: FormBuilder, private requestService: RequestService, private modalService: NgbModal) {
    this.form = this.fb.group({
      titulo: ['', Validators.required],
      descripcion: ['', Validators.required]
    })
  }

  ngOnInit() {
    console.log(this.tramite);
  }

  submitSeguimiento() {
    this.formSubmitted = true;
    setTimeout(() => {
      createSpinner({ target: document.getElementById('spinner-submit')!, width: "60px" });
      showSpinner((document as any).getElementById('spinner-submit'));
    }, 50);

    let seguimiento: SeguimientoForm = {
      //id_solicitud: this.tramite!.id_solicitud,
      id_usuario: 1,
      //titulo: this.form.value.titulo,
      //descripcion: this.form.value.descripcion,
      //tipo: 1,
      fecha: new Date().toISOString()
    }

    this.requestService.postSeguimiento(seguimiento).subscribe({
      next: response => {
        const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });//llamar modal exito
        modalRef.componentInstance.titulo = "Nota guardada";
        modalRef.componentInstance.cuerpo = "Se guardó la nota exitosamente.";
        modalRef.componentInstance.isPositive = true;
        modalRef.componentInstance.mostrarBotones = false;
        modalRef.result.then((close) => { }, dismiss => {
          this.modal.close()
        })
      },
      error: error => {
        //modal error
      }
    })

  }
}
