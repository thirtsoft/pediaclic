import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateMesurecroissanceComponent } from './create-mesurecroissance-component';

describe('CreateMesurecroissanceComponent', () => {
  let component: CreateMesurecroissanceComponent;
  let fixture: ComponentFixture<CreateMesurecroissanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateMesurecroissanceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateMesurecroissanceComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
