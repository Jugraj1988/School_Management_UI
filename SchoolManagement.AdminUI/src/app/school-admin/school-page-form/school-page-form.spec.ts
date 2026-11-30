import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SchoolPageForm } from './school-page-form';

describe('SchoolPageForm', () => {
  let component: SchoolPageForm;
  let fixture: ComponentFixture<SchoolPageForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SchoolPageForm],
    }).compileComponents();

    fixture = TestBed.createComponent(SchoolPageForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
