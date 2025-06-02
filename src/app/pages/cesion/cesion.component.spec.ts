import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CesionComponent } from './cesion.component';

describe('CesionComponent', () => {
  let component: CesionComponent;
  let fixture: ComponentFixture<CesionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CesionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CesionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
