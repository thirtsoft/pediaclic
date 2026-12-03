import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListMedicamentComponent } from './list-medicament-component';

describe('ListMedicamentComponent', () => {
  let component: ListMedicamentComponent;
  let fixture: ComponentFixture<ListMedicamentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListMedicamentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListMedicamentComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
