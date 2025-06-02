import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RedireccionComponent } from './redireccion.component';

describe('RedireccionComponent', () => {
  let component: RedireccionComponent;
  let fixture: ComponentFixture<RedireccionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RedireccionComponent]
    });
    fixture = TestBed.createComponent(RedireccionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
