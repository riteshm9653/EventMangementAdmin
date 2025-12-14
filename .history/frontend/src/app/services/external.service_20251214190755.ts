import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PincodeResponse, PincodeRequest } from './api.models';

@Injectable({
  providedIn: 'root',
})
export class ExternalService {
  private BASE_URL = 'http://localhost:9090/api';

  constructor(private http: HttpClient) {}

  /**
   * 9. Lookup Pincode for City/State
   * POST /api/postalpincode
   * Input: { pincode: string }
   * Returns: { city: string, state: string }
   *
   * Description:
   * Looks up city and state information for a given pincode.
   * This endpoint calls an external API via the backend proxy.
   *
   * Usage Example:
   * this.externalService.lookupPincode('560001').subscribe(
   *   (response) => {
   *     console.log('City:', response.city);      // "Bangalore"
   *     console.log('State:', response.state);    // "Karnataka"
   *   },
   *   (error) => {
   *     console.error('Pincode lookup failed:', error);
   *   }
   * );
   *
   * Success Response Example:
   * {
   *   pincode: "560001",
   *   city: "Bangalore",
   *   state: "Karnataka"
   * }
   *
   * Error Response Example:
   * {
   *   status: 400,
   *   message: "Invalid pincode"
   * }
   *
   * Notes:
   * - Requires valid 6-digit Indian pincode
   * - Used for address form validation
   * - Backend proxy prevents CORS issues
   * - Response times may vary based on external API availability
   */
  lookupPincode(pincode: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/postalpincode`, {
      pincode: pincode,
    });
  }

  /**
   * Validate Pincode Format
   * Local validation method - no API call
   * Input: pincode (string)
   * Returns: boolean indicating if pincode format is valid
   *
   * Indian pincodes:
   * - Must be exactly 6 digits
   * - Must be numeric only
   *
   * Usage:
   * if (this.externalService.isValidPincode('560001')) {
   *   this.lookupPincode('560001').subscribe(...);
   * }
   */
  isValidPincode(pincode: string): boolean {
    const pincodeRegex = /^\d{6}$/;
    return pincodeRegex.test(pincode);
  }

  /**
   * Lookup Pincode with Validation
   * Combines validation and lookup in one method
   * Input: pincode (string)
   * Returns: Observable<any> or error if format invalid
   *
   * Usage:
   * this.externalService.lookupPincodeWithValidation('560001').subscribe(
   *   (response) => { ... },
   *   (error) => { ... }
   * );
   */
  lookupPincodeWithValidation(pincode: string): Observable<any> {
    if (!this.isValidPincode(pincode)) {
      throw new Error('Invalid pincode format. Pincode must be 6 digits.');
    }
    return this.lookupPincode(pincode);
  }
}
