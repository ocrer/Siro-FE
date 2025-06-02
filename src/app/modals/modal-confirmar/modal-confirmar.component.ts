import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modal-confirmar',
  templateUrl: './modal-confirmar.component.html',
  styleUrls: ['./modal-confirmar.component.css']
})

export class ModalConfirmarComponent {
  @Input() titulo: string = "";
  @Input() cuerpo: string = "";
  @Input() isPositive?: boolean = true;
  @Input() mostrarBotones?: boolean = true;
  @Input() textoBoton?: string = "Confirmar";
  @Output() funcion: EventEmitter<void> = new EventEmitter();

  constructor(public modal: NgbActiveModal){}

  accion(){
    this.funcion.emit();
    this.modal.close()
  }
}
