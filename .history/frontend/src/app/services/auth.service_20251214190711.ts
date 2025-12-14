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
  generateCaptcha(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/generate-captcha`);
  }

  /**
   * 2. Validate CAPTCHA
   * POST /api/validate-captcha
   * Input: { username: string, captchaId: string, captchaText: string }
   * Returns: { success: boolean, message: string, ... }
   */
  validateCaptcha(captchaId: string, captchaText: string, username?: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/validate-captcha`, {
      username: username || '',
      captchaId: captchaId,
      captchaText: captchaText,
    });
  }

  /**
   * 3. Register new user
   * POST /api/register
   * Input: { name: string, username: string, password: string }
   * Returns: { success: boolean, message: string, role: string, name: string, username: string, id: number }
   */
  register(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/register`, body);
  }

  /**
   * 4. User Login
   * POST /api/login
   * Input: { username: string, password: string, role?: string }
   * Returns: { success: boolean, message: string, role: string, name: string, username: string, id: number }
   */
  login(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/login`, body);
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
