import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalredirectComponent } from './externalredirect.component';

describe('ExternalredirectComponent', () => {
  let component: ExternalredirectComponent;
  let fixture: ComponentFixture<ExternalredirectComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExternalredirectComponent]
    });
    fixture = TestBed.createComponent(ExternalredirectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
