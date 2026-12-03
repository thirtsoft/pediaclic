import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjoutPrescriptionComponent } from './ajout-prescription-component';

describe('AjoutPrescriptionComponent', () => {
  let component: AjoutPrescriptionComponent;
  let fixture: ComponentFixture<AjoutPrescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AjoutPrescriptionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AjoutPrescriptionComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
