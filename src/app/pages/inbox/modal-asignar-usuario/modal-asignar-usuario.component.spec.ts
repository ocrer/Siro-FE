import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalAsignarUsuarioComponent } from './modal-asignar-usuario.component';

describe('ModalAsignarUsuarioComponent', () => {
  let component: ModalAsignarUsuarioComponent;
  let fixture: ComponentFixture<ModalAsignarUsuarioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalAsignarUsuarioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalAsignarUsuarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
