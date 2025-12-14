import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import {
  CaptchaResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ValidateCaptchaRequest,
} from './api.models';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private BASE_URL = 'http://localhost:9090/api';

  constructor(private http: HttpClient) {}

  /**
   * 1. Generate CAPTCHA
   * GET /api/generate-captcha
   * Returns: { captchaId: string, imageBase64: string }
   */
  generateCaptcha(): Observable<CaptchaResponse> {
    return this.http.get<CaptchaResponse>(`${this.BASE_URL}/generate-captcha`);
  }

  /**
   * Check if username exists
   * GET /api/check-username?username=xxx
   * Returns: { exists: boolean, message: string }
   */
  checkUsername(username: string): Observable<{ exists: boolean; message: string }> {
    return this.http.get<{ exists: boolean; message: string }>(
      `${this.BASE_URL}/check-username?username=${username}`
    );
  }

  /**
   * 2. Validate CAPTCHA
   * POST /api/validate-captcha
   * Input: { username: string, captchaId: string, captchaText: string }
   * Returns: { success: boolean, message: string, ... }
   */
  validateCaptcha(
    captchaId: string,
    captchaText: string,
    username?: string
  ): Observable<LoginResponse> {
    const request: ValidateCaptchaRequest = {
      username: username || '',
      captchaId: captchaId,
      captchaText: captchaText,
    };
    return this.http.post<LoginResponse>(`${this.BASE_URL}/validate-captcha`, request);
  }

  /**
   * 3. Register new user
   * POST /api/register
   * Input: { name: string, username: string, password: string }
   * Returns: { success: boolean, message: string, role: string, name: string, username: string, id: number }
   */
  register(registerData: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.BASE_URL}/register`, registerData).pipe(
      tap((response) => {
        if (response.success) {
          // Store user data on successful registration
          localStorage.setItem('username', response.username || '');
          localStorage.setItem('name', response.name || '');
          localStorage.setItem('userId', response.id?.toString() || '');
          localStorage.setItem('role', response.role || 'USER');
        }
      })
    );
  }

  /**
   * 4. User Login
   * POST /api/login
   * Input: { username: string, password: string, role?: string }
   * Returns: { success: boolean, message: string, role: string, name: string, username: string, id: number }
   */
  login(loginData: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.BASE_URL}/login`, loginData).pipe(
      tap((response) => {
        if (response.success) {
          // Store user data on successful login (No JWT - Simple Project)
          localStorage.setItem('loggedIn', 'true');
          localStorage.setItem('username', response.username || '');
          localStorage.setItem('name', response.name || '');
          localStorage.setItem('userId', response.id?.toString() || '');
          localStorage.setItem('role', response.role || 'USER');
        }
      })
    );
  }

  /**
   * Check if user is logged in
   * Retrieves from localStorage
   */
  isLoggedIn(): boolean {
    return localStorage.getItem('loggedIn') === 'true';
  }

  /**
   * Get current user info from localStorage
   */
  getCurrentUser(): any {
    return {
      username: localStorage.getItem('username'),
      role: localStorage.getItem('role'),
      name: localStorage.getItem('name'),
      userId: localStorage.getItem('userId'),
    };
  }

  /**
   * Logout user - clear localStorage
   */
  logout(): void {
    localStorage.removeItem('username');
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('userId');
  }
}
