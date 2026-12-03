import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjoutEditMedicamentComponent } from './ajout-edit-medicament-component';

describe('AjoutEditMedicamentComponent', () => {
  let component: AjoutEditMedicamentComponent;
  let fixture: ComponentFixture<AjoutEditMedicamentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AjoutEditMedicamentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AjoutEditMedicamentComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
