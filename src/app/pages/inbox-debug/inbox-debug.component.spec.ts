import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InboxDebugComponent } from './inbox-debug.component';

describe('InboxDebugComponent', () => {
  let component: InboxDebugComponent;
  let fixture: ComponentFixture<InboxDebugComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InboxDebugComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InboxDebugComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
