import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserListExtComponent } from './user-list-ext.component';

describe('UserListExtComponent', () => {
  let component: UserListExtComponent;
  let fixture: ComponentFixture<UserListExtComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserListExtComponent]
    });
    fixture = TestBed.createComponent(UserListExtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
