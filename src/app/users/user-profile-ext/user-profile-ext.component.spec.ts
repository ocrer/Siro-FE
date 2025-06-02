import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserProfileExtComponent } from './user-profile-ext.component';

describe('UserProfileExtComponent', () => {
  let component: UserProfileExtComponent;
  let fixture: ComponentFixture<UserProfileExtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProfileExtComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserProfileExtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
