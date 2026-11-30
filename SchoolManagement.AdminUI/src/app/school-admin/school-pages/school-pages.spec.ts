import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SchoolPages } from './school-pages';

describe('SchoolPages', () => {
  let component: SchoolPages;
  let fixture: ComponentFixture<SchoolPages>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SchoolPages],
    }).compileComponents();

    fixture = TestBed.createComponent(SchoolPages);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
