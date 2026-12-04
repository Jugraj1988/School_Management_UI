
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../enviroments/enviroment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  roleId: string;
  roleName: string;
  fullName: string;
  email: string;
  isActive: boolean;
  schoolId: number | null;
  userId: number;
  profileImageUrl: string | null;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl =
    `${environment.apiUrl}/Authentication/login`;

  constructor(private http: HttpClient) { }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(this.apiUrl, credentials)
      .pipe(
        tap(response => {
          if (response?.token && response?.user) {
            sessionStorage.setItem('token', response.token);
            sessionStorage.setItem(
              'user',
              JSON.stringify(response.user)
            );
          }
        })
      );
  }

  getToken(): string | null {
    return sessionStorage.getItem('token');
  }

  getUser(): AuthUser | null {
    const user = sessionStorage.getItem('user');

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user) as AuthUser;
    } catch {
      return null;
    }
  }

  getRole(): string | null {
    return this.getUser()?.roleName ?? null;
  }

  getProfileImageUrl(): string | null {
  return this.getUser()?.profileImageUrl ?? null;
}

// to updaye the profile image url in the session storage after user updates their profile image

private profileImageSubject = new BehaviorSubject<string | null>(
  this.getUser()?.profileImageUrl ?? null
);

profileImage$ = this.profileImageSubject.asObservable();

updateProfileImageUrl(imageUrl: string | null): void {
  const user = this.getUser();

  if (!user) return;

  user.profileImageUrl = imageUrl;

  sessionStorage.setItem('user', JSON.stringify(user));

  this.profileImageSubject.next(imageUrl);
}

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  hasRole(roleName: string): boolean {
    return this.getUser()?.roleName?.trim().toLowerCase()
      === roleName.trim().toLowerCase();
  }

  changePassword(request: {
    currentPassword: string;
    newPassword: string;
  }): Observable<any> {

    return this.http.post(
      `${environment.apiUrl}/Authentication/change-password`,
      request
    );
  }

  logout(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  }
}
