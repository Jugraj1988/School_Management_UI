import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SchoolPageResponse, SchoolPageService } from '../../core/services/school-page-service';
import { finalize } from 'rxjs/operators';
import { FileUploadService } from '../../core/services/fileUploadService';

@Component({
  selector: 'app-school-pages',
  standalone: false,
  templateUrl: './school-pages.html',
  styleUrls: ['./school-pages.css']
})
export class SchoolPagesComponent implements OnInit {

  pages: SchoolPageResponse[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  private activeEditor: any;

  // School Image Library
schoolImages: any[] = [];
isImageLibraryOpen = false;
isLoadingImages = false;
selectedImageUrl = '';

  constructor(private schoolPageService: SchoolPageService, private cdr: ChangeDetectorRef, private fileUploadService: FileUploadService) {}

  ngOnInit(): void {
    this.loadPages();
  }

  loadPages(): void {
  this.isLoading = true;
  this.errorMessage = '';

  this.schoolPageService.getMyPages()
    .pipe(
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        this.pages = response;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          error.error?.Message ||
          'Unable to load school pages.';

        console.error('School Pages API Error:', error);
      }
    });
}

openImageLibrary(): void {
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
  this.selectedImageUrl = this.fileUploadService.getImageUrl(
    image.imageUrl
  );
}

insertSelectedImage(): void {
  if (!this.selectedImageUrl) {
    return;
  }

  // We'll connect this to the TinyMCE editor in the next step.
  this.isImageLibraryOpen = false;
}

  deletePage(id: number): void {
    if (!confirm('Are you sure you want to delete this page?')) {
      return;
    }

    this.schoolPageService.deletePage(id).subscribe({
      next: () => {
        this.successMessage = 'Page deleted successfully.';
        this.loadPages();

        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          error.error?.Message ||
          'Unable to delete page.';
          this.cdr.detectChanges();
      }
    });
  }
}