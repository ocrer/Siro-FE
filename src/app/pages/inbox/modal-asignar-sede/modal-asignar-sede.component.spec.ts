import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalAsignarSedeComponent } from './modal-asignar-sede.component';

describe('ModalAsignarSedeComponent', () => {
  let component: ModalAsignarSedeComponent;
  let fixture: ComponentFixture<ModalAsignarSedeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalAsignarSedeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalAsignarSedeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
