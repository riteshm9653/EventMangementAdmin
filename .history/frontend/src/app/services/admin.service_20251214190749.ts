import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserProfile } from './api.models';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private BASE_URL = 'http://localhost:9090/api';

  constructor(private http: HttpClient) {}

  /**
   * 8. Get All Users (Admin Only)
   * GET /api/admin/users
   * Returns: Array of UserProfile objects
   * Access: Admin role required
   * Usage: this.adminService.getAllUsers().subscribe(users => { ... })
   *
   * Response Example:
   * [
   *   {
   *     id: 1,
   *     userId: 1,
   *     username: "john_doe",
   *     firstName: "John",
   *     lastName: "Doe",
   *     dob: "1990-01-01",
   *     pincode: "560001",
   *     address1: "123 Main St",
   *     address2: "Apt 4B",
   *     city: "Bangalore",
   *     state: "Karnataka",
   *     role: "USER",
   *     active: true
   *   },
   *   { ... more users ... }
   * ]
   */
  getAllUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.BASE_URL}/admin/users`);
  }

  /**
   * Get Single User by ID (Admin Only)
   * GET /api/admin/users/{id}
   * Input: userId (number)
   * Returns: UserProfile object
   * Usage: this.adminService.getUserById(1).subscribe(user => { ... })
   */
  getUserById(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.BASE_URL}/admin/users/${userId}`);
  }

  /**
   * Delete User (Admin Only)
   * DELETE /api/admin/users/{id}
   * Input: userId (number)
   * Returns: Success message or status
   * Warning: This action cannot be undone
   */
  deleteUser(userId: number): Observable<any> {
    return this.http.delete<any>(`${this.BASE_URL}/admin/users/${userId}`);
  }

  /**
   * Update User Status (Admin Only)
   * PATCH /api/admin/users/{id}/status
   * Input: userId (number), status object { active: boolean }
   * Returns: Updated UserProfile
   * Usage: Toggle user activation status
   */
  updateUserStatus(userId: number, active: boolean): Observable<any> {
    return this.http.patch(`${this.BASE_URL}/admin/users/${userId}/status`, {
      active: active,
    });
  }
}
