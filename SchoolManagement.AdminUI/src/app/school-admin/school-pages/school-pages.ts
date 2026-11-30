import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SchoolPageResponse, SchoolPageService } from '../../core/services/school-page-service';
import { finalize } from 'rxjs/operators';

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

  constructor(private schoolPageService: SchoolPageService, private cdr: ChangeDetectorRef) {}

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