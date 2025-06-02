import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserProfileIntComponent } from './user-profile-int.component';

describe('UserProfileIntComponent', () => {
  let component: UserProfileIntComponent;
  let fixture: ComponentFixture<UserProfileIntComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProfileIntComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserProfileIntComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
