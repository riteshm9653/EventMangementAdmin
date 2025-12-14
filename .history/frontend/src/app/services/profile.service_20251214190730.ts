import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserProfile, PincodeResponse } from './api.models';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private BASE_URL = 'http://localhost:9090/api';

  constructor(private http: HttpClient) {}

  /**
   * 5. Get User Profile by Username
   * GET /api/usersinfo?username={username}
   * Input: username (string)
   * Returns: UserProfile object
   */
  getProfileByUsername(username: string): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.BASE_URL}/usersinfo?username=${username}`
    );
  }

  /**
   * 6. Create User Profile
   * POST /api/usersinfo
   * Input: UserProfile object
   * Returns: Created UserProfile with id
   * Note: Usually called automatically during registration
   */
  createProfile(profileData: UserProfile): Observable<UserProfile> {
    return this.http.post<UserProfile>(`${this.BASE_URL}/usersinfo`, profileData);
  }

  /**
   * 7. Update User Profile
   * PUT /api/usersinfo/{id}
   * Input: Profile id (number), ProfileData object
   * Returns: Updated UserProfile object
   * Example: updateProfile(1, { firstName: 'John', lastName: 'Doe', ... })
   */
  updateProfile(profileId: number, profileData: UserProfile): Observable<UserProfile> {
    return this.http.put<UserProfile>(
      `${this.BASE_URL}/usersinfo/${profileId}`,
      profileData
    );
  }

  /**
   * 8. Get All Users (Admin Only)
   * GET /api/admin/users
   * Returns: Array of UserProfile objects
   */
  getAllUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.BASE_URL}/admin/users`);
  }

  /**
   * 9. Lookup Pincode for City/State
   * POST /api/postalpincode
   * Input: { pincode: string }
   * Returns: { city: string, state: string }
   */
  lookupPincode(pincode: string): Observable<PincodeResponse> {
    return this.http.post<PincodeResponse>(`${this.BASE_URL}/postalpincode`, {
      pincode: pincode,
    });
  }
}
