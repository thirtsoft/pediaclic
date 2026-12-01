import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListMesurecroissanceComponent } from './list-mesurecroissance-component';

describe('ListMesurecroissanceComponent', () => {
  let component: ListMesurecroissanceComponent;
  let fixture: ComponentFixture<ListMesurecroissanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListMesurecroissanceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListMesurecroissanceComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
