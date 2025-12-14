import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import {
  faUserCircle,
  faSignOutAlt,
  faEdit,
  faTimes,
  faSave,
} from '@fortawesome/free-solid-svg-icons';
import { Subject, takeUntil } from 'rxjs';

interface ProfileData {
  id?: number;
  userId?: number;
  username?: string;
  firstName: string;
  lastName: string;
  dob: string;
  address1: string;
  address2: string;
  pincode: string;
  city: string;
  state: string;
  role?: string;
  active?: boolean;
}

interface PincodeResponse {
  city: string;
  state: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile implements OnInit, OnDestroy {
  username: string | null = null;
  role: string | null = null;
  isEditing = false;
  isLoadingProfile = false;
  isSaving = false;
  isResolvingPincode = false;
  originalProfile!: ProfileData;
  private destroy$ = new Subject<void>();

  profile: ProfileData = {
    firstName: '',
    lastName: '',
    dob: '',
    address1: '',
    address2: '',
    pincode: '',
    city: '',
    state: '',
  };

  constructor(
    private http: HttpClient,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    library: FaIconLibrary
  ) {
    // Register required icons once for this component
    library.addIcons(faUserCircle, faSignOutAlt, faEdit, faTimes, faSave);
  }

  ngOnInit(): void {
    this.username = localStorage.getItem('username');
    this.role = localStorage.getItem('role');
        this.username = localStorage.getItem('username') || 'Admin';
    this.role = localStorage.getItem('role') || 'ADMIN';

    // Redirect if not logged in
    if (!localStorage.getItem('loggedIn')) {
      this.router.navigate(['/auth']);
    }
    this.setNameFromUsername();
    this.fetchProfile();
  }

  setNameFromUsername() {
    if (this.username) {
      const parts = this.username.trim().split(' ');
      this.profile.firstName = parts[0] || '';
      this.profile.lastName = parts.slice(1).join(' ') || '';
    }
  }

  fetchProfile() {
    this.isLoadingProfile = true;
    this.http
      .get<ProfileData>(`http://localhost:9090/api/usersinfo?username=${this.username}`)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          if (data) {
            this.profile = { ...data };
            if (!this.profile.firstName && this.username) {
              this.setNameFromUsername();
            }
          }
          this.isLoadingProfile = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoadingProfile = false;
          this.toastr.error('Failed to load profile', 'Error');
          this.cdr.markForCheck();
        },
      });
  }

  enableEdit() {
    console.log('Edit mode enabled');
    console.log('Current state - isEditing:', this.isEditing, 'isSaving:', this.isSaving);
    this.toastr.info('Edit mode enabled', 'Profile');
    this.isEditing = true;
    this.originalProfile = { ...this.profile };
    this.cdr.markForCheck();
    console.log('After enable - isEditing:', this.isEditing);
  }

  cancelEdit() {
    console.log('Edit cancelled');
    this.toastr.info('Changes discarded', 'Profile');
    this.profile = { ...this.originalProfile };
    this.isEditing = false;
    this.cdr.markForCheck();
  }

  onPincodeChange(event: any) {
    let pincode = event.target.value.replace(/\D/g, '').slice(0, 6);
    event.target.value = pincode;
    this.profile.pincode = pincode;

    if (pincode.length === 6) {
      this.fetchCityState(pincode);
    } else {
      this.profile.city = '';
      this.profile.state = '';
      this.cdr.markForCheck();
    }
  }

  fetchCityState(pincode: string) {
    // Call the external postal pincode API directly from frontend
    // Removed backend proxy logic
    const externalApiUrl = `https://api.postalpincode.in/pincode/${pincode}`;

    this.isResolvingPincode = true;
    this.http
      .get<any[]>(externalApiUrl)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response && response.length > 0) {
            const data = response[0];
            if (data.Status === 'Success' && data.PostOffice && data.PostOffice.length > 0) {
              const office = data.PostOffice[0];
              this.profile.city = office.District || '';
              this.profile.state = office.State || '';
              this.toastr.success('City & State auto-filled from pincode');
            } else {
              this.toastr.warning('Pincode not found. Please enter manually.');
              this.profile.city = '';
              this.profile.state = '';
            }
          }
          this.isResolvingPincode = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.isResolvingPincode = false;
          this.toastr.error('Unable to fetch pincode data. Please enter city & state manually.');
          this.profile.city = '';
          this.profile.state = '';
          this.cdr.markForCheck();
        },
      });
  }

  saveProfile() {
    console.log('saveProfile called');
    console.log('Profile data:', this.profile);
    console.log('isEditing:', this.isEditing);
    console.log('isSaving:', this.isSaving);

    // Show immediate feedback
    this.toastr.info('Validating profile data...', 'Saving');

    if (!this.profile.firstName || !this.profile.address1 || !this.profile.pincode) {
      console.error('Validation failed:', {
        firstName: this.profile.firstName,
        address1: this.profile.address1,
        pincode: this.profile.pincode,
      });
      this.toastr.error(
        'Please fill all required fields: First Name, Address, and Pincode',
        'Validation Failed'
      );
      return;
    }

    this.toastr.info('Preparing to save...', 'Processing');
    this.isSaving = true;
    this.cdr.markForCheck();

    // Add username and role to profile before saving
    this.profile.username = this.username || '';
    this.profile.role = this.role || 'USER';
    this.profile.active = true;
    // Ensure userId is populated from localStorage when missing
    const storedUserId = localStorage.getItem('userId');
    if (!this.profile.userId && storedUserId) {
      this.profile.userId = Number(storedUserId);
    }

    const endpoint = this.profile.id
      ? `http://localhost:9090/api/usersinfo/${this.profile.id}`
      : 'http://localhost:9090/api/usersinfo';

    const method = this.profile.id ? 'PUT' : 'POST';
    console.log(`Sending ${method} request to:`, endpoint);
    console.log('Payload:', this.profile);

    this.toastr.info(`Sending ${method} request to server...`, 'Saving');

    const request = this.profile.id
      ? this.http.put(endpoint, this.profile)
      : this.http.post(endpoint, this.profile);

    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        console.log('Save successful, response:', response);

        // Update profile with response data (faster than refetching)
        if (response) {
          this.profile = { ...response };
          console.log('Profile updated from response');
        }

        // Reset all flags immediately
        this.isSaving = false;
        this.isEditing = false;
        console.log('Flags reset - isSaving:', this.isSaving, 'isEditing:', this.isEditing);

        // Force UI update
        this.cdr.detectChanges();

        this.toastr.success('Profile saved successfully!', 'Success');
        console.log('Save complete, UI should show "Up to date" now');
      },
      error: (err) => {
        console.error('Save failed:', err);
        console.error('Error details:', {
          status: err.status,
          message: err.message,
          error: err.error,
        });
        this.isSaving = false;
        this.cdr.markForCheck();
        this.toastr.error(
          'Failed to save profile: ' + (err.error?.message || err.message || 'Unknown error')
        );
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  logout() {
    localStorage.clear();
    // Navigate to login if using router
    this.router.navigate(['/auth']);
  }
}
