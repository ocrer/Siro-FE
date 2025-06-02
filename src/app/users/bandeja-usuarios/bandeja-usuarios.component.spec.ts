import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BandejaUsuariosComponent } from './bandeja-usuarios.component';

describe('BandejaUsuariosComponent', () => {
  let component: BandejaUsuariosComponent;
  let fixture: ComponentFixture<BandejaUsuariosComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BandejaUsuariosComponent]
    });
    fixture = TestBed.createComponent(BandejaUsuariosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
