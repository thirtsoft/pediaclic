import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditerConsultationComponent } from './editer-consultation-component';

describe('EditerConsultationComponent', () => {
  let component: EditerConsultationComponent;
  let fixture: ComponentFixture<EditerConsultationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditerConsultationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditerConsultationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
