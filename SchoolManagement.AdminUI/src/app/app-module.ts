import {
  NgModule,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';

import { BrowserModule } from '@angular/platform-browser';
import { DatePipe, TitleCasePipe } from '@angular/common';

import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AuthInterceptor } from './core/interceptors/auth-interceptor';
import { AppRoutingModule } from './app-routing-module';

import { App } from './app';
import { LoginComponent } from './auth/login/login';
import { AdminLayout } from './layout/admin-layout/admin-layout';
import { Dashboard } from './dashboard/dashboard';
import { Schools } from './schools/schools';
import { Users } from './users/users';
import { Roles } from './roles/roles';
import { NotFound } from './not-found/not-found';
import { Teachers } from './teachers/teachers';
import { Students } from './students/students';
import { SchoolAdminLayout } from './layouts/school-admin-layout/school-admin-layout';
import { SchoolAdminDashboard } from './pages/school-admin-dashboard/school-admin-dashboard';
import { TeacherDashboard } from './features/teacher/teacher-dashboard/teacher-dashboard';
import { TeacherLayout } from './features/teacher/teacher-layout/teacher-layout';
import { TeacherStudents } from './features/teacher/teacher-students/teacher-students';
import { TeacherClasses } from './teacher/my-classes/my-classes';
import { Attendance } from './teacher/attendance/attendance';
import { AttendanceHistory } from './teacher/attendance-history/attendance-history';
import { Profile } from './shared/profile/profile';
import { StudentLayout } from './features/student/student-layout/student-layout';
import { StudentDashboard } from './features/student/dashboard/student-dashboard';
import { MyAttendance } from './features/student/my-attendance/my-attendance';
import { StudentClasses } from './features/student/my-classes/my-classes';
import { UpdatePassword } from './app/autht/update-password/update-password';
import { SchoolPagesComponent } from './school-admin/school-pages/school-pages';
import { SchoolPageForm } from './school-admin/school-page-form/school-page-form';
import { EditorModule } from '@tinymce/tinymce-angular';
import { PublicSchoolPage } from './public-website/public-school-page/public-school-page';
import { WebsiteMenuComponent } from './features/school-admin/website-menu/website-menu';
import { ProfileImageComponent } from './shared/profile-image/profile-image';
import { BulkImportComponent } from './components/bulk-import/bulk-import';

@NgModule({
  declarations: [
    App,
    LoginComponent,
    AdminLayout,
    Dashboard,
    Schools,
    Users,
    Roles,
    NotFound,
    Teachers,
    Students,
    SchoolAdminLayout,
    SchoolAdminDashboard,
    TeacherDashboard,
    TeacherLayout,
    TeacherStudents,
    TeacherClasses,
    Attendance,
    AttendanceHistory,
    Profile,
    StudentLayout,
    StudentDashboard,
    StudentClasses,
    MyAttendance,
    UpdatePassword,
    SchoolPagesComponent,
    SchoolPageForm,
    PublicSchoolPage,
    WebsiteMenuComponent,
    ProfileImageComponent,
    BulkImportComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    DatePipe,
    EditorModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection(),
    provideHttpClient(withInterceptors([AuthInterceptor])),
  ],
  bootstrap: [App],
})
export class AppModule {}
