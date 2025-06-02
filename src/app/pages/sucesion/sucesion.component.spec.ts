import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuCesionComponent } from './sucesion.component';

describe('CesionComponent', () => {
  let component: SuCesionComponent;
  let fixture: ComponentFixture<SuCesionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuCesionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuCesionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
