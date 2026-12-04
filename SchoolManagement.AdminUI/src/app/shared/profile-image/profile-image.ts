
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FileUploadResponse, FileUploadService } from '../../core/services/fileUploadService';
import { AuthService } from '../../core/services/AuthService';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-profile-image',
  standalone: false,
  templateUrl: './profile-image.html',
  styleUrls: ['./profile-image.css']
})
export class ProfileImageComponent implements OnInit, OnDestroy {

  profileImageUrl: string | null = null;
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  images: FileUploadResponse[] = [];
  isLoadingImages = false;

  isUploading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    public fileUploadService: FileUploadService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}
  

  ngOnInit(): void {
    this.profileImageUrl = this.authService.getUser()?.profileImageUrl ?? null;
    this.loadExistingImages();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.successMessage = '';
    this.errorMessage = '';

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      this.errorMessage = 'Only JPG, PNG and WEBP images are allowed.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size must not exceed 5 MB.';
      input.value = '';
      return;
    }

    this.selectedFile = file;

    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }

    this.previewUrl = URL.createObjectURL(file);
  }

  loadExistingImages(): void {
  this.isLoadingImages = true;

  this.fileUploadService.getMyImages().subscribe({
    next: (response) => {
      this.images = response.data || [];
      this.isLoadingImages = false;
      this.cdr.detectChanges();
    },
    error: () => {
      this.isLoadingImages = false;
      this.errorMessage = 'Failed to load existing images.';
    }
  });
}

selectExistingImage(image: FileUploadResponse): void {
  this.profileImageUrl = image.imageUrl;
  this.authService.updateProfileImageUrl(image.imageUrl);
}

  uploadProfileImage(): void {

  if (!this.selectedFile) {
    this.errorMessage = 'Please select an image first.';
    return;
  }

  this.isUploading = true;
  this.errorMessage = '';
  this.successMessage = '';

  this.fileUploadService.uploadImages(
    [this.selectedFile],
    'Profile'
  )
  .pipe(
    finalize(() => {
      this.isUploading = false;
      this.cdr.detectChanges();
    })
  )
  .subscribe({
    next: (response) => {

      const uploadedImage = response.data?.[0];

      if (!uploadedImage?.imageUrl) {
        this.errorMessage = 'Image URL was not returned.';
        return;
      }

      this.profileImageUrl = uploadedImage.imageUrl;

      this.authService.updateProfileImageUrl(
        uploadedImage.imageUrl
      );

      this.selectedFile = null;

      if (this.previewUrl) {
        URL.revokeObjectURL(this.previewUrl);
        this.previewUrl = null;
      }

        // Refresh existing images from API
  this.loadExistingImages();

      this.successMessage = 'Profile image updated successfully.';
    },

    error: (error) => {
      this.errorMessage =
        error.error?.message || 'Failed to upload profile image.';
    }
  });
}

  get displayImage(): string {
    if (this.previewUrl) {
    return this.previewUrl;
  }

  return this.fileUploadService.getImageUrl(
    this.profileImageUrl
  );
  }

  ngOnDestroy(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
  }
}
