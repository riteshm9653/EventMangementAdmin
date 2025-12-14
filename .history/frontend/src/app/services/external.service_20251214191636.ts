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
   */
  lookupPincode(pincode: string): Observable<PincodeResponse> {
    const request: PincodeRequest = { pincode };
    return this.http.post<PincodeResponse>(
      `${this.BASE_URL}/postalpincode`,
      request
    );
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
   * Returns: Observable<PincodeResponse> or error if format invalid
   *
   * Usage:
   * this.externalService.lookupPincodeWithValidation('560001').subscribe(
   *   (response) => { ... },
   *   (error) => { ... }
   * );
   */
  lookupPincodeWithValidation(pincode: string): Observable<PincodeResponse> {
    if (!this.isValidPincode(pincode)) {
      throw new Error('Invalid pincode format. Pincode must be 6 digits.');
    }
    return this.lookupPincode(pincode);
  }
}
