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
   * Returns: {
   *   id: number,
   *   userId: number,
   *   username: string,
   *   firstName: string,
   *   lastName: string,
   *   dob: string,
   *   pincode: string,
   *   address1: string,
   *   address2: string,
   *   city: string,
   *   state: string,
   *   role: string,
   *   active: boolean
   * }
   */
  getProfileByUsername(username: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/usersinfo?username=${username}`);
  }

  /**
   * 6. Create User Profile
   * POST /api/usersinfo
   * Input: UserProfile object
   * Returns: Created UserProfile with id
   * Note: Usually called automatically during registration
   */
  createProfile(profileData: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/usersinfo`, profileData);
  }

  /**
   * 7. Update User Profile
   * PUT /api/usersinfo/{id}
   * Input: Profile id (number), ProfileData object
   * Returns: Updated UserProfile object
   * Example: updateProfile(1, { firstName: 'John', lastName: 'Doe', ... })
   */
  updateProfile(profileId: number, profileData: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/usersinfo/${profileId}`, profileData);
  }

  /**
   * 8. Get All Users (Admin Only)
   * GET /api/admin/users
   * Returns: Array of UserProfile objects
   * Example response:
   * [
   *   {
   *     id: 1,
   *     userId: 1,
   *     username: "john_doe",
   *     firstName: "John",
   *     lastName: "Doe",
   *     ...
   *   },
   *   { ... }
   * ]
   */
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.BASE_URL}/admin/users`);
  }

  /**
   * 9. Lookup Pincode for City/State
   * POST /api/postalpincode
   * Input: { pincode: string }
   * Returns: { city: string, state: string }
   * Example: lookupPincode('560001') → { city: 'Bangalore', state: 'Karnataka' }
   * Note: Calls external API via backend proxy
   */
  lookupPincode(pincode: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/postalpincode`, {
      pincode: pincode,
    });
  }
}
