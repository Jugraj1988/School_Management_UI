import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/enviroment';
export interface CreateSchoolPageRequest {
  pageType: string;
  slug: string;
  title: string;
  content: string;
  isPublished: boolean;
}

export interface UpdateSchoolPageRequest {
  pageType: string;
  slug: string;
  title: string;
  content: string;
  isPublished: boolean;
}

export interface SchoolPageResponse {
  schoolPageId: number;
  schoolId: number;
  pageType: string;
  slug: string;
  title: string;
  content: string;
  isPublished: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SchoolPageService {

  private apiUrl = `${environment.apiUrl}/SchoolPages`;

  constructor(private http: HttpClient) {}

  // Get all pages of logged-in school
  getMyPages(): Observable<SchoolPageResponse[]> {
    return this.http.get<SchoolPageResponse[]>(
      `${this.apiUrl}/my-pages`
    );
  }

  // Get page by ID
  getMyPageById(id: number): Observable<SchoolPageResponse> {
    return this.http.get<SchoolPageResponse>(
      `${this.apiUrl}/my-pages/${id}`
    );
  }

  // Create page
  createPage(request: CreateSchoolPageRequest): Observable<SchoolPageResponse> {
    return this.http.post<SchoolPageResponse>(
      this.apiUrl,
      request
    );
  }

  // Update page
  updatePage(
    id: number,
    request: UpdateSchoolPageRequest
  ): Observable<SchoolPageResponse> {
    return this.http.put<SchoolPageResponse>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  // Delete page
  deletePage(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  // Get published page (public)
  getPublicPage(
    schoolId: number,
    slug: string
  ): Observable<SchoolPageResponse> {
    return this.http.get<SchoolPageResponse>(
      `${this.apiUrl}/public/${schoolId}/${slug}`
    );
  }
}