import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WebsiteMenu } from './website-menu';

describe('WebsiteMenu', () => {
  let component: WebsiteMenu;
  let fixture: ComponentFixture<WebsiteMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WebsiteMenu],
    }).compileComponents();

    fixture = TestBed.createComponent(WebsiteMenu);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
