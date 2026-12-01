import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditerMesurecroissanceComponent } from './editer-mesurecroissance-component';

describe('EditerMesurecroissanceComponent', () => {
  let component: EditerMesurecroissanceComponent;
  let fixture: ComponentFixture<EditerMesurecroissanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditerMesurecroissanceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditerMesurecroissanceComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
