
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/enviroment';

export interface FileUploadResponse {
  fileUploadId: number;
  originalFileName: string;
  imageUrl: string;
  fileType: string;
  fileSize: number;
  uploadType: string;
}

export interface FileUploadApiResponse {
  message: string;
  data: FileUploadResponse[];
}

@Injectable({ providedIn: 'root' })
export class FileUploadService {

  private readonly uploadEndpoint = `${environment.apiUrl}/FileUpload/images`;

  constructor(private readonly http: HttpClient) {}

  uploadImages(
    files: File[],
    uploadType: 'Profile' | 'SchoolPage'
  ): Observable<FileUploadApiResponse> {

    const formData = new FormData();

    files.forEach(file => {
      formData.append('Files', file, file.name);
    });

    formData.append('UploadType', uploadType);

    return this.http.post<FileUploadApiResponse>(
      this.uploadEndpoint,
      formData
    );
  }

  getImageUrl(imagePath: string | null | undefined): string {

    if (!imagePath) {
      return 'assets/images/default-profile.png';
    }

    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    return `${environment.apiBaseUrl}${imagePath}`;
  }

  getSchoolImages(): Observable<FileUploadApiResponse> {
  return this.http.get<FileUploadApiResponse>(
    `${environment.apiUrl}/FileUpload/school-images`
  );
}
getMyImages(): Observable<FileUploadApiResponse> {
  return this.http.get<FileUploadApiResponse>(
    `${environment.apiUrl}/FileUpload/my-images`
  );
}

}
