import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RentalRequestEditComponent } from './rental-request-edit.component';

describe('RentalRequestEditComponent', () => {
  let component: RentalRequestEditComponent;
  let fixture: ComponentFixture<RentalRequestEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RentalRequestEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RentalRequestEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
