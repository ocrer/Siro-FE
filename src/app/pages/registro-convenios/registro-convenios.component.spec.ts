import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistroConveniosComponent } from './registro-convenios.component';

describe('RegistroConveniosComponent', () => {
  let component: RegistroConveniosComponent;
  let fixture: ComponentFixture<RegistroConveniosComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegistroConveniosComponent]
    });
    fixture = TestBed.createComponent(RegistroConveniosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
