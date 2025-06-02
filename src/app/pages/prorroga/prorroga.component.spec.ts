import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProrrogaComponent } from './prorroga.component';

describe('CesionComponent', () => {
  let component: ProrrogaComponent;
  let fixture: ComponentFixture<ProrrogaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProrrogaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProrrogaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
