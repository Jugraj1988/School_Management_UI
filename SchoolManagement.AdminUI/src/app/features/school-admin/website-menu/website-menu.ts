import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { SchoolWebsiteMenu } from '../../../models/SchoolWebsiteMenuModel';
import { SchoolsService } from '../../../core/services/school';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SchoolPageResponse, SchoolPageService } from '../../../core/services/school-page-service';

@Component({
  selector: 'app-website-menu',
  templateUrl: './website-menu.html',
  styleUrls: ['./website-menu.css'],
  standalone: false
})
export class WebsiteMenuComponent implements OnInit {

  menus: SchoolWebsiteMenu[] = [];
  schoolPages: SchoolPageResponse[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  menuForm!: FormGroup;

  isEditMode = false;
  editingMenuId: number | null = null;

  constructor(
    private schoolPageService: SchoolPageService,
    private schoolsService: SchoolsService,
    private cdr: ChangeDetectorRef,

    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadMenus();
    this.loadSchoolPages();
  }

  initializeForm(): void {
    this.menuForm = this.fb.group({
      menuTitle: ['', [Validators.required, Validators.maxLength(100)]],
      schoolPageId: [null],
      parentId: [null],
      menuOrder: [0, [Validators.required]],
      isVisible: [true]
    });
  }

  loadSchoolPages(): void {
    this.schoolPageService.getMyPages()
      .subscribe({
        next: (response) => {
          this.schoolPages = response || [];

          console.log('School Pages:', this.schoolPages);
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message || 'Failed to load school pages.';
        }
      });
  }

  get parentMenus(): SchoolWebsiteMenu[] {
    return this.menus
      .filter(menu =>
        menu.parentId === null &&
        menu.schoolPageId === null &&
        menu.schoolWebsiteMenuId !== this.editingMenuId
      )
      .sort((a, b) => a.menuOrder - b.menuOrder);
  }

  getChildMenus(parentId: number): SchoolWebsiteMenu[] {
    return this.menus
      .filter(menu => menu.parentId === parentId)
      .sort((a, b) => a.menuOrder - b.menuOrder);
  }

  get mainMenus(): SchoolWebsiteMenu[] {
  return this.menus
    .filter(menu => menu.parentId == null)
    .sort((a, b) => a.menuOrder - b.menuOrder);
}

  loadMenus(): void {

  this.loading = true;
  this.errorMessage = '';

  this.schoolsService.getMyWebsiteMenus()
    .subscribe({
      next: (response) => {

        this.menus = response.data || [];

        this.loading = false;
        this.cdr.detectChanges(); // Trigger change detection after updating menus

        console.log('Menus loaded:', this.menus);
      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Failed to load website menus.';

        console.error(error);
      }
    });
}

  saveMenu(): void {

    if (this.menuForm.invalid) {
      this.menuForm.markAllAsTouched();
      return;
    }

    const formValue = this.menuForm.value;

    const request = {
      menuTitle: formValue.menuTitle,
      schoolPageId: formValue.schoolPageId
        ? Number(formValue.schoolPageId)
        : null,
      parentId: formValue.parentId
        ? Number(formValue.parentId)
        : null,
      menuOrder: Number(formValue.menuOrder),
      isVisible: formValue.isVisible
    };

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.schoolsService.createWebsiteMenu(request)
      .subscribe({
        next: (response) => {

          this.saving = false;

          this.successMessage =
            response?.message ||
            response?.Message ||
            'Website menu added successfully.';

          this.menuForm.reset({
            menuTitle: '',
            schoolPageId: null,
            parentId: null,
            menuOrder: 0,
            isVisible: true
          });

          this.loadMenus();
        },

        error: (error) => {

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            error?.error?.Message ||
            'Failed to add website menu.';

        }
      });
  }

  editMenu(menu: SchoolWebsiteMenu): void {

    this.isEditMode = true;
    this.editingMenuId = menu.schoolWebsiteMenuId;

    this.menuForm.patchValue({
      menuTitle: menu.menuTitle,
      schoolPageId: menu.schoolPageId,
      parentId: menu.parentId,
      menuOrder: menu.menuOrder,
      isVisible: menu.isVisible
    });

    this.successMessage = '';
    this.errorMessage = '';
  }

  cancelEdit(): void {

    this.isEditMode = false;
    this.editingMenuId = null;

    this.menuForm.reset({
      menuTitle: '',
      schoolPageId: null,
      parentId: null,
      menuOrder: 0,
      isVisible: true
    });

    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteMenu(menuId: number): void {

    const confirmed = confirm(
      'Are you sure you want to delete this website menu?'
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.schoolsService.deleteWebsiteMenu(menuId)
      .subscribe({
        next: (response) => {

          this.successMessage =
            response?.message ||
            response?.Message ||
            'Website menu deleted successfully.';

          this.loadMenus();
        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            error?.error?.Message ||
            'Failed to delete website menu.';
        }
      });
  }

}