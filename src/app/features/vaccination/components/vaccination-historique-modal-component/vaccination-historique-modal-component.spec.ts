import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VaccinationHistoriqueModalComponent } from './vaccination-historique-modal-component';

describe('VaccinationHistoriqueModalComponent', () => {
  let component: VaccinationHistoriqueModalComponent;
  let fixture: ComponentFixture<VaccinationHistoriqueModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VaccinationHistoriqueModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VaccinationHistoriqueModalComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
