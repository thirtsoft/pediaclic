import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateVaccinationComponent } from './create-vaccination-component';

describe('CreateVaccinationComponent', () => {
  let component: CreateVaccinationComponent;
  let fixture: ComponentFixture<CreateVaccinationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateVaccinationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateVaccinationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
