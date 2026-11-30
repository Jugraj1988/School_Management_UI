import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PublicSchoolPage } from './public-school-page';

describe('PublicSchoolPage', () => {
  let component: PublicSchoolPage;
  let fixture: ComponentFixture<PublicSchoolPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PublicSchoolPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicSchoolPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
