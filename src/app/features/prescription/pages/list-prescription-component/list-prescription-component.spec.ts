import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListPrescriptionComponent } from './list-prescription-component';

describe('ListPrescriptionComponent', () => {
  let component: ListPrescriptionComponent;
  let fixture: ComponentFixture<ListPrescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListPrescriptionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListPrescriptionComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
