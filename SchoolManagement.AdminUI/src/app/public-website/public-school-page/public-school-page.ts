import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SchoolPageResponse, SchoolPageService } from '../../core/services/school-page-service';

@Component({
  selector: 'app-public-school-page',
  standalone: false,
  templateUrl: './public-school-page.html',
  styleUrl: './public-school-page.css'
})
export class PublicSchoolPage implements OnInit {

  page: SchoolPageResponse | null = null;

  isLoading = true;
  errorMessage = '';
  currentYear = new Date().getFullYear();

  constructor(
    private route: ActivatedRoute,
    private schoolPageService: SchoolPageService,
    private router: Router, 
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const schoolId = Number(params.get('schoolId'));
      const slug = params.get('slug');

      if (!schoolId || !slug) {
        this.errorMessage = 'Invalid page URL.';
        this.isLoading = false;
        return;
      }

      this.loadPage(schoolId, slug);
    });
  }

  loadPage(schoolId: number, slug: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.page = null;

    this.schoolPageService.getPublicPage(schoolId, slug)
      .subscribe({
        next: (response) => {
          this.page = response;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message ||
            error.error?.Message ||
            'Page not found or not published.';

          this.isLoading = false;
        this.router.navigate(['/not-found']);
        this.cdr.detectChanges();

        }
      });
  }
}
