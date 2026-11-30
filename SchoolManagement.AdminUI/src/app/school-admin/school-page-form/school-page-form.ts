
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

import {
  SchoolPageService,
  SchoolPageResponse,
  CreateSchoolPageRequest,
  UpdateSchoolPageRequest
} from '../../core/services/school-page-service';

import { environment } from '../../enviroments/enviroment';

import {
  SCHOOL_PAGE_EDITOR_CONFIG,
  cleanEditorContent
} from '../school page editor/school-page-editor';

@Component({
  selector: 'app-school-page-form',
  standalone: false,
  styleUrl: './school-page-form.css',
  templateUrl: './school-page-form.html'
})
export class SchoolPageForm implements OnInit {

  pageForm!: FormGroup;

  environment = environment;

  // Editor configuration comes from separate file
  editorConfig = SCHOOL_PAGE_EDITOR_CONFIG;

  isEditMode = false;
  pageId!: number;

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  pageTypes = [
    'About',
    'Vision',
    'Mission',
    'Academics',
    'Admissions',
    'Facilities',
    'Contact',
    'Other'
  ];

  // =====================================
  // CONSTRUCTOR
  // =====================================

  constructor(
    private fb: FormBuilder,
    private schoolPageService: SchoolPageService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // =====================================
  // COMPONENT INITIALIZATION
  // =====================================

  ngOnInit(): void {

    this.initializeForm();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEditMode = true;
      this.pageId = Number(id);

      if (isNaN(this.pageId) || this.pageId <= 0) {

        this.errorMessage = 'Invalid page ID.';
        return;

      }

      this.loadPage();

    }

  }

  // =====================================
  // INITIALIZE FORM
  // =====================================

  initializeForm(): void {

    this.pageForm = this.fb.group({

      pageType: ['', Validators.required],

      slug: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        ]
      ],

      title: ['', Validators.required],

      content: ['', Validators.required],

      isPublished: [false]

    });

  }

  // =====================================
  // LOAD EXISTING PAGE
  // =====================================

  loadPage(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.schoolPageService.getMyPageById(this.pageId)

      .pipe(

        finalize(() => {

          this.isLoading = false;
          this.cdr.detectChanges();

        })

      )

      .subscribe({

        next: (response: SchoolPageResponse) => {

          console.log('School Page Response:', response);

          this.pageForm.patchValue({

            pageType: response.pageType,

            slug: response.slug,

            title: response.title,

            content: cleanEditorContent(response.content || ''),

            isPublished: response.isPublished

          });

          console.log('Form Value:', this.pageForm.value);

        },

        error: (error) => {

          console.error('Load Page Error:', error);

          this.errorMessage =
            error.error?.message ||
            error.error?.Message ||
            'Unable to load page.';

        }

      });

  }

  // =====================================
  // SAVE PAGE
  // =====================================

  savePage(): void {

    if (this.pageForm.invalid) {

      this.pageForm.markAllAsTouched();
      return;

    }

    this.isSaving = true;

    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.pageForm.value;

    const request = {

      pageType: formValue.pageType,

      slug: formValue.slug.trim().toLowerCase(),

      title: formValue.title.trim(),

      content: cleanEditorContent(formValue.content || ''),

      isPublished: formValue.isPublished

    };

    const operation = this.isEditMode

      ? this.schoolPageService.updatePage(
          this.pageId,
          request as UpdateSchoolPageRequest
        )

      : this.schoolPageService.createPage(
          request as CreateSchoolPageRequest
        );

    operation

      .pipe(

        finalize(() => {

          this.isSaving = false;

        })

      )

      .subscribe({

        next: () => {

          this.successMessage = this.isEditMode
            ? 'Page updated successfully.'
            : 'Page created successfully.';

          setTimeout(() => {

            this.router.navigate(['/school-admin/school-pages']);

          }, 1200);

        },

        error: (error) => {

          console.error('Save Page Error:', error);

          this.errorMessage =
            error.error?.message ||
            error.error?.Message ||
            'Unable to save page.';

        }

      });

  }

  // =====================================
  // CANCEL
  // =====================================

  cancel(): void {

    this.router.navigate(['/school-admin/school-pages']);

  }

  // =====================================
  // FORM CONTROLS
  // =====================================

  get f() {

    return this.pageForm.controls;

  }

}