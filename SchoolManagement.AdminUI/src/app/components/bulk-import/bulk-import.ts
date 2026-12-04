
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { BulkImportResult, BulkImportRowResult, BulkImportService } from '../../core/services/bulk-import-service';
import { SchoolClassService } from '../../core/services/school-class';
import { AcademicYearService } from '../../core/services/acadmicYearService';

type ImportType = 'students' | 'teachers';

@Component({
  selector: 'app-bulk-import',
  standalone: false,
  templateUrl: './bulk-import.html',
  styleUrls: ['./bulk-import.css']
})
export class BulkImportComponent implements OnInit {

  importType: ImportType = 'students';

  selectedFile: File | null = null;

  // Student import fields
  initialPassword = '';
  schoolClassId = 0;
  academicYearId = 0;

  classes: any[] = [];
  academicYears: any[] = [];

  // Preview
  previewRows: BulkImportRowResult[] = [];
  totalRows = 0;
  validRows = 0;
  invalidRows = 0;

  // Import result
  importResult: BulkImportResult | null = null;

  isLoading = false;
  isImporting = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private bulkImportService: BulkImportService,
  private schoolClassService: SchoolClassService,
  private academicYearService: AcademicYearService,
  private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
  this.loadClasses();
  this.loadAcademicYears();
}

loadClasses(): void {
  this.schoolClassService.getAllClasses().subscribe({
    next: (response: any) => {
      this.classes = response.data || [];
    },
    error: (error) => {
      console.error('Error loading classes:', error);
    }
  });
}

loadAcademicYears(): void {
  this.academicYearService.getAllAcademicYears().subscribe({
    next: (response: any) => {
      this.academicYears = (response.data || [])
        .filter((year: any) => year.isActive);
    },
    error: (error) => {
      console.error('Error loading academic years:', error);
    }
  });
}

  selectImportType(type: ImportType): void {
    this.importType = type;
    this.resetImport();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.resetPreview();

    if (!file) {
      this.selectedFile = null;
      return;
    }

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension !== 'xlsx') {
      this.errorMessage = 'Please select an Excel (.xlsx) file.';
      this.selectedFile = null;
      input.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.errorMessage = 'File size cannot exceed 10 MB.';
      this.selectedFile = null;
      input.value = '';
      return;
    }

    this.selectedFile = file;
    this.errorMessage = '';
  }

  previewImport(): void {
    if (!this.selectedFile) {
      this.errorMessage = 'Please select an Excel file.';
      return;
    }

    if (this.importType === 'students') {

      if (!this.initialPassword.trim()) {
        this.errorMessage = 'Please enter the common initial password.';
        return;
      }

      if (this.schoolClassId <= 0 || this.academicYearId <= 0) {
        this.errorMessage = 'Please select class and academic year.';
        return;
      }

      this.isLoading = true;

      this.bulkImportService.previewStudents(
        this.selectedFile,
        this.initialPassword,
        this.schoolClassId,
        this.academicYearId
      ).subscribe({
        next: response => {
          this.setPreview(response.data as BulkImportRowResult[]);
          this.successMessage = response.message;
          this.isLoading = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view
        },
        error: error => {
          this.handleError(error);
          this.isLoading = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        }
      });

    } else {

      this.isLoading = true;

      this.bulkImportService.previewTeachers(
        this.selectedFile
      ).subscribe({
        next: response => {
          this.setPreview(response.data as BulkImportRowResult[]);
          this.successMessage = response.message;
          this.isLoading = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        },
        error: error => {
          this.handleError(error);
          this.isLoading = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        }
      });
    }
  }

  private setPreview(rows: BulkImportRowResult[]): void {
    this.previewRows = rows || [];

    this.totalRows = this.previewRows.length;
    this.validRows = this.previewRows.filter(x => x.isValid).length;
    this.invalidRows = this.previewRows.filter(x => !x.isValid).length;

    this.importResult = null;
  }

  confirmImport(): void {
    if (!this.selectedFile || this.validRows === 0) {
      this.errorMessage = 'There are no valid rows to import.';
      return;
    }

    if (!confirm(`Import ${this.validRows} valid records?`)) {
      return;
    }

    this.isImporting = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.importType === 'students') {

      this.bulkImportService.importStudents(
        this.selectedFile,
        this.initialPassword,
        this.schoolClassId,
        this.academicYearId
      ).subscribe({
        next: response => {
          this.importResult = response.data as BulkImportResult;
          this.successMessage = response.message;
          this.isImporting = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        },
        error: error => {
          this.handleError(error);
          this.isImporting = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        }
      });

    } else {

      this.bulkImportService.importTeachers(
        this.selectedFile
      ).subscribe({
        next: response => {
          this.importResult = response.data as BulkImportResult;
          this.successMessage = response.message;
          this.isImporting = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        },
        error: error => {
          this.handleError(error);
          this.isImporting = false;
          this.cdr.detectChanges(); // Trigger change detection to update the view

        }
      });
    }
  }

  private handleError(error: any): void {
    this.errorMessage =
      error?.error?.message ||
      error?.error?.Message ||
      error?.error ||
      'Something went wrong. Please try again.';

    this.successMessage = '';
  }

  private resetPreview(): void {
    this.previewRows = [];
    this.totalRows = 0;
    this.validRows = 0;
    this.invalidRows = 0;
    this.importResult = null;
    this.successMessage = '';
    this.errorMessage = '';
  }

  resetImport(): void {
    this.selectedFile = null;
    this.initialPassword = '';
    this.schoolClassId = 0;
    this.academicYearId = 0;
    this.resetPreview();
  }

  get canImport(): boolean {
    return this.validRows > 0 &&
      !this.isLoading &&
      !this.isImporting;
  }
}
