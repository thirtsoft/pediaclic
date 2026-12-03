import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditerRendezvousComponent } from './editer-rendezvous-component';

describe('EditerRendezvousComponent', () => {
  let component: EditerRendezvousComponent;
  let fixture: ComponentFixture<EditerRendezvousComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditerRendezvousComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditerRendezvousComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
