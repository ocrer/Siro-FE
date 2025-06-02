import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { AuthService } from 'src/app/services/auth.service';
import { ModalConfirmarComponent } from 'src/app/modals/modal-confirmar/modal-confirmar.component';


@Component({
  selector: 'app-redireccion',
  templateUrl: './redireccion.component.html',
  styleUrls: ['./redireccion.component.css']
})
export class RedireccionComponent {
  constructor(private authService: AuthService, private router: Router, private modalService: NgbModal) {

  }

  ngOnInit() {
    this.router.navigate(['registro']); // Redirige al admin a registro de convenios
     /*
      const modalRef = this.modalService.open(ModalConfirmarComponent, { centered: true });//llamar modal error
      modalRef.componentInstance.titulo = "Error";
      modalRef.componentInstance.cuerpo = "Este usuario no se ha configurado para este sistema correctamente, por favor contacta al departamento de desarrollo para corregir este problema.";
      modalRef.componentInstance.isPositive = false;
      modalRef.componentInstance.mostrarBotones = false;
    */
  }
}
