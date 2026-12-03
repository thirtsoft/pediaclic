import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListRendezvousComponent } from './list-rendezvous-component';

describe('ListRendezvousComponent', () => {
  let component: ListRendezvousComponent;
  let fixture: ComponentFixture<ListRendezvousComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListRendezvousComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListRendezvousComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
