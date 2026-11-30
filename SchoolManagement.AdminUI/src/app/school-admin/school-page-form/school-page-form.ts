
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
  createSchoolPageEditorConfig,
  cleanEditorContent
} from '../school page editor/school-page-editor';

import { FileUploadService } from '../../core/services/fileUploadService';

@Component({
  selector: 'app-school-page-form',
  standalone: false,
  styleUrl: './school-page-form.css',
  templateUrl: './school-page-form.html'
})
export class SchoolPageForm implements OnInit {

  pageForm!: FormGroup;
  private activeEditor: any;

  environment = environment;

  // Editor configuration comes from separate file
  editorConfig: any;

  isEditMode = false;
  pageId!: number;

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  selectedImageFile: File | null = null;
  imageUrlInput = '';
  isUploadingImage = false;

  // School Image Library
  schoolImages: any[] = [];
  isImageLibraryOpen = false;
  isLoadingImages = false;
  selectedImageUrl = '';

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
    private cdr: ChangeDetectorRef,
    private fileUploadService: FileUploadService
  ) {
    this.editorConfig = createSchoolPageEditorConfig(
      this.fileUploadService,
      (editor) => this.openImageLibrary(editor)
    );
  }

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

  uploadAndInsertImage(): void {
    if (!this.selectedImageFile) {
      return;
    }

    this.isUploadingImage = true;

    this.fileUploadService
      .uploadImages([this.selectedImageFile], 'SchoolPage')
      .pipe(
        finalize(() => {
          this.isUploadingImage = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          const image = response.data?.[0];

          if (!image) {
            return;
          }

          this.activeEditor.insertContent(
            `<img src="${this.getSchoolImageUrl(image.imageUrl)}" alt="School image" />`
          );

          this.isImageLibraryOpen = false;
          this.selectedImageFile = null;
        },
        error: (error) => {
          console.error('Image upload failed:', error);
          this.errorMessage =
            error.error?.message || 'Unable to upload image.';
        }
      });
  }

  insertImageByUrl(): void {
    const url = this.imageUrlInput.trim();

    if (!url || !this.activeEditor) {
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return;
      }

      this.activeEditor.insertContent(
        `<img src="${parsedUrl.href}" alt="School image" />`
      );

      this.isImageLibraryOpen = false;
      this.imageUrlInput = '';
    } catch {
      this.errorMessage = 'Please enter a valid image URL.';
    }
  }

  onLibraryImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.selectedImageFile = input.files?.[0] || null;
  }

  openImageLibrary(editor: any): void {
    this.activeEditor = editor;

    this.isImageLibraryOpen = true;
    this.isLoadingImages = true;
    this.selectedImageUrl = '';

    this.fileUploadService.getSchoolImages()
      .pipe(
        finalize(() => {
          this.isLoadingImages = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.schoolImages = response.data || [];
        },
        error: (error) => {
          console.error('Load School Images Error:', error);

          this.errorMessage =
            error.error?.message ||
            'Unable to load school images.';
        }
      });
  }

  selectSchoolImage(image: any): void {
    this.selectedImageUrl = this.getSchoolImageUrl(image.imageUrl);

    console.log('Selected image:', image);
    console.log('Selected image URL:', this.selectedImageUrl);

    this.cdr.detectChanges();
  }
  insertSelectedImage(): void {
    if (!this.selectedImageUrl || !this.activeEditor) {
      return;
    }

    this.activeEditor.insertContent(
      `<img src="${this.selectedImageUrl}" alt="School image" />`
    );

    this.isImageLibraryOpen = false;
    this.selectedImageUrl = '';
  }

  getSchoolImageUrl(imagePath: string): string {
    return this.fileUploadService.getImageUrl(imagePath);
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