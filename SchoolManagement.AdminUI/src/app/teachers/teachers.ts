
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TeacherService } from '../core/services/teacher-services';
import { finalize } from 'rxjs/operators';
import { SchoolClassService } from '../core/services/school-class';
import { TeacherClassService } from '../core/services/teacher-class-service';
import { environment } from '../enviroments/enviroment';
import { Students } from '../students/students';

@Component({
  selector: 'app-teachers',
  standalone: false,
  templateUrl: './teachers.html',
  styleUrls: ['./teachers.css']
})
export class Teachers implements OnInit {

  teachers: any[] = [];
  filteredTeachers: any[] = [];
  showAssignmentPanel = false;

selectedTeacher: any = null;

availableClasses: any[] = [];
assignedClasses: any[] = [];

selectedClassIds: number[] = [];

assignmentLoading = false;
assignmentSaving = false;

  teacherForm!: FormGroup;

  loading = false;
  saving = false;

  showForm = false;
  isEditMode = false;

  selectedTeacherId: number | null = null;

  searchText = '';

  errorMessage = '';
  successMessage = '';

  constructor(
  private fb: FormBuilder,
  private teacherService: TeacherService,
  private schoolClassService: SchoolClassService,
  private teacherClassService: TeacherClassService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.initializeForm();

    this.loadTeachers();
  }

  // Initialize Reactive Form
  initializeForm(): void {
    this.teacherForm = this.fb.group({
      fullName: ['', [
        Validators.required,
        Validators.minLength(4),
        Validators.maxLength(30)
      ]],

      email: ['', [
        Validators.required,
        Validators.email,
        Validators.maxLength(50)
      ]],

      phoneNumber: ['', [
        Validators.required,
        Validators.pattern(/^\d{10,12}$/)
      ]],

      address: ['', [
        Validators.maxLength(100)
      ]],

      password: ['', [
        Validators.required,
        Validators.maxLength(12)
      ]],

      qualification: ['']
    });
  }

  // Get All Teachers
 loadTeachers(): void {

  this.loading = true;
  this.errorMessage = '';

  this.cdr.detectChanges();

  this.teacherService.getAllTeachers()
    .pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {

        this.teachers = response.data ?? [];
        this.filteredTeachers = [...this.teachers];

        this.cdr.detectChanges();

        console.log('Teachers count:', this.teachers.length);
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load teachers.';

        this.cdr.detectChanges();
      }
    });
}

getProfileImage(imageUrl: string | null): string {
  if (!imageUrl) {
    return 'assets/images/default-profile.png';
  }

  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }

  return environment.apiBaseUrl + imageUrl;
}
  // Search Teachers
  searchTeachers(): void {
    const search = this.searchText.toLowerCase().trim();

    this.filteredTeachers = this.teachers.filter(teacher =>
      teacher.fullName?.toLowerCase().includes(search) ||
      teacher.email?.toLowerCase().includes(search) ||
      teacher.phoneNumber?.includes(search)
    );
  }

  // Open Add Teacher Form
  openAddForm(): void {
    this.isEditMode = false;
    this.selectedTeacherId = null;
    this.teacherForm.reset();

    this.teacherForm.get('password')?.setValidators([
      Validators.required,
      Validators.maxLength(12)
    ]);

    this.teacherForm.get('password')?.updateValueAndValidity();

    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Open Edit Teacher Form
  editTeacher(teacher: any): void {
    this.isEditMode = true;
    this.selectedTeacherId = teacher.teacherId;

    this.teacherForm.patchValue({
      fullName: teacher.fullName,
      email: teacher.email,
      phoneNumber: teacher.phoneNumber,
      address: teacher.address,
      qualification: teacher.qualification,
      password: ''
    });

    // Password is not required when updating
    this.teacherForm.get('password')?.clearValidators();
    this.teacherForm.get('password')?.updateValueAndValidity();

    // Apply Update DTO phone validation
    this.teacherForm.get('phoneNumber')?.setValidators([
      Validators.required,
      Validators.pattern(/^[9876]\d{9,11}$/)
    ]);

    // Apply Update DTO full name validation
    this.teacherForm.get('fullName')?.setValidators([
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(30)
    ]);

    this.teacherForm.get('fullName')?.updateValueAndValidity();
    this.teacherForm.get('phoneNumber')?.updateValueAndValidity();

    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Save Teacher (Add / Update)
  saveTeacher(): void {
    if (this.teacherForm.invalid) {
      this.teacherForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.teacherForm.value;

    if (this.isEditMode && this.selectedTeacherId !== null) {

      const request = {
        fullName: formValue.fullName,
        email: formValue.email,
        phoneNumber: formValue.phoneNumber,
        address: formValue.address,
        qualification: formValue.qualification,
        updatedAt: new Date().toISOString()
      };

      this.teacherService.updateTeacher(
        this.selectedTeacherId,
        request
      ).subscribe({
        next: () => {
          this.successMessage = 'Teacher updated successfully.';
          this.finishSave();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = error.error?.message || 'Unable to update teacher.';
          this.saving = false;
        }
      });

    } else {

      const request = {
        fullName: formValue.fullName,
        email: formValue.email,
        phoneNumber: formValue.phoneNumber,
        address: formValue.address,
        password: formValue.password,
        qualification: formValue.qualification
      };

      this.teacherService.createTeacher(request).subscribe({
        next: () => {
          this.successMessage = 'Teacher created successfully.';
          this.finishSave();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = error.error?.message || 'Unable to create teacher.';
          this.saving = false;
        }
      });
    }
  }

  // After Successful Save
  finishSave(): void {
    this.showForm = false;
    this.saving = false;
    this.loadTeachers();
  }

  // Activate Teacher
  activateTeacher(teacherId: number): void {
    if (!confirm('Are you sure you want to activate this teacher?')) {
      return;
    }

    this.teacherService.activateTeacher(teacherId).subscribe({
      next: () => {
        this.successMessage = 'Teacher activated successfully.';
        this.loadTeachers();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to activate teacher.';
      }
    });
  }

  // Deactivate Teacher
  deactivateTeacher(teacherId: number): void {
    if (!confirm('Are you sure you want to deactivate this teacher?')) {
      return;
    }

    this.teacherService.deactivateTeacher(teacherId).subscribe({
      next: () => {
        this.successMessage = 'Teacher deactivated successfully.';
        this.loadTeachers();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to deactivate teacher.';
      }
    });
  }

  // Close Form
  closeForm(): void {
    this.showForm = false;
    this.teacherForm.reset();
    this.errorMessage = '';
  }

  // Open Assignment Panel
openAssignmentPanel(teacher: any): void {
  this.selectedTeacher = teacher;
  this.showAssignmentPanel = true;

  this.availableClasses = [];
  this.assignedClasses = [];
  this.selectedClassIds = [];

  this.errorMessage = '';
  this.successMessage = '';

  this.loadAvailableClasses();
  this.loadAssignedClasses();
}

// Load All School Classes
loadAvailableClasses(): void {
  this.assignmentLoading = true;

  this.schoolClassService.getAllClasses().subscribe({
    next: (response) => {
      this.availableClasses = response.data ?? response;
      this.assignmentLoading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error(error);
      this.errorMessage = 'Unable to load school classes.';
      this.assignmentLoading = false;
      this.cdr.detectChanges();
    }
  });
}

// Load Classes Already Assigned to Teacher
loadAssignedClasses(): void {
  this.teacherClassService
    .getTeacherClasses(this.selectedTeacher.teacherId)
    .subscribe({
      next: (response) => {
        this.assignedClasses = response.data ?? response;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to load assigned classes.';
        this.cdr.detectChanges();
      }
    });
}

// Select / Deselect Class
toggleClassSelection(classId: number, checked: boolean): void {
  if (checked) {
    if (!this.selectedClassIds.includes(classId)) {
      this.selectedClassIds.push(classId);
    }
  } else {
    this.selectedClassIds =
      this.selectedClassIds.filter(id => id !== classId);
  }
}

// Check Whether Class Is Already Assigned
isClassAssigned(classId: number): boolean {
  return this.assignedClasses.some(
    assignment => assignment.schoolClassId === classId
  );
}

// Save Teacher-Class Assignments
saveClassAssignments(): void {
  if (!this.selectedClassIds.length) {
    this.errorMessage = 'Please select at least one class.';
    return;
  }

  this.assignmentSaving = true;
  this.errorMessage = '';

  const request = {
    teacherId: this.selectedTeacher.teacherId,
    schoolClassIds: this.selectedClassIds
  };

  this.teacherClassService.assignClasses(request).subscribe({
    next: () => {
      this.successMessage = 'Classes assigned successfully.';
      this.selectedClassIds = [];
      this.assignmentSaving = false;
      this.loadAssignedClasses();
    },
    error: (error) => {
      console.error(error);
      this.errorMessage =
        error.error?.message || 'Unable to assign classes.';

      this.assignmentSaving = false;
    }
  });
}

// Remove Class Assignment
removeClassAssignment(id: number): void {
  if (!confirm('Are you sure you want to remove this class assignment?')) {
    return;
  }

  this.teacherClassService.removeAssignment(id).subscribe({
    next: () => {
      this.successMessage = 'Class assignment removed successfully.';
      this.loadAssignedClasses();
    },
    error: (error) => {
      console.error(error);
      this.errorMessage = 'Unable to remove class assignment.';
    }
  });
}


// Close Assignment Panel
closeAssignmentPanel(): void {
  this.showAssignmentPanel = false;
  this.selectedTeacher = null;
  this.selectedClassIds = [];
  this.errorMessage = '';
}

  // Form Validation Helper
  get f() {
    return this.teacherForm.controls;
  }
}
