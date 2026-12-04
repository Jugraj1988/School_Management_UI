
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/enviroment';

export interface BulkImportRowResult {
  rowNumber: number;
  isValid: boolean;
  errorMessage: string | null;
  fullName: string | null;
  email: string | null;
}

export interface BulkImportResult {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  successfulImports: number;
  failedImports: number;
  rows: BulkImportRowResult[];
}

export interface BulkImportResponse {
  message: string;
  totalRows?: number;
  validRows?: number;
  invalidRows?: number;
  data: BulkImportRowResult[] | BulkImportResult;
}

@Injectable({
  providedIn: 'root'
})
export class BulkImportService {

  private apiUrl = `${environment.apiBaseUrl}/api/BulkImport`;

  constructor(private http: HttpClient) {}

  previewStudents(
    file: File,
    initialPassword: string,
    schoolClassId: number,
    academicYearId: number
  ): Observable<BulkImportResponse> {

    const formData = new FormData();

    formData.append('file', file);
    formData.append('initialPassword', initialPassword);
    formData.append('schoolClassId', schoolClassId.toString());
    formData.append('academicYearId', academicYearId.toString());

    return this.http.post<BulkImportResponse>(
      `${this.apiUrl}/preview-students`,
      formData
    );
  }

  previewTeachers(file: File): Observable<BulkImportResponse> {

    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<BulkImportResponse>(
      `${this.apiUrl}/preview-teachers`,
      formData
    );
  }

  importStudents(
    file: File,
    initialPassword: string,
    schoolClassId: number,
    academicYearId: number
  ): Observable<any> {

    const formData = new FormData();

    formData.append('file', file);
    formData.append('initialPassword', initialPassword);
    formData.append('schoolClassId', schoolClassId.toString());
    formData.append('academicYearId', academicYearId.toString());

    return this.http.post(
      `${this.apiUrl}/import-students`,
      formData
    );
  }

  importTeachers(file: File): Observable<any> {

    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(
      `${this.apiUrl}/import-teachers`,
      formData
    );
  }
}
