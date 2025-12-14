# Frontend Services Documentation

## Overview

This document explains how to use all the service files for API integration in the Angular frontend application.

---

## 1. AuthService

**File**: `src/app/services/auth.service.ts`

**Purpose**: Handle all authentication-related API calls (login, register, CAPTCHA validation)

**Methods**:

### generateCaptcha()

```typescript
generateCaptcha(): Observable<any>
```

- **Endpoint**: GET /api/generate-captcha
- **Use Case**: Generate a new CAPTCHA image
- **Returns**: CAPTCHA ID and image data
- **Example**:

```typescript
this.authService.generateCaptcha().subscribe(
  (response) => {
    this.captchaId = response.captchaId;
    this.captchaImage = response.image;
  },
  (error) => {
    console.error('Failed to generate CAPTCHA:', error);
  }
);
```

### validateCaptcha(captchaId, captchaText, username?)

```typescript
validateCaptcha(captchaId: string, captchaText: string, username?: string): Observable<any>
```

- **Endpoint**: POST /api/validate-captcha
- **Use Case**: Validate user's CAPTCHA input before login/register
- **Parameters**:
  - `captchaId`: ID of generated CAPTCHA
  - `captchaText`: User's text input for CAPTCHA
  - `username`: Optional username for registration
- **Returns**: Validation result (success/failure)
- **Example**:

```typescript
this.authService.validateCaptcha(this.captchaId, this.captchaText).subscribe(
  (response) => {
    if (response.success) {
      this.isCaptchaValidated = true;
    }
  },
  (error) => {
    this.toastr.error('Invalid CAPTCHA');
  }
);
```

### register(body)

```typescript
register(body: any): Observable<any>
```

- **Endpoint**: POST /api/register
- **Use Case**: Register a new user account
- **Parameters**: User registration data object

```typescript
{
  username: string,
  password: string,
  email: string,
  // ... other fields
}
```

- **Returns**: Registered user data with ID
- **Example**:

```typescript
const userData = {
  username: 'john_doe',
  password: 'secure_password',
  email: 'john@example.com',
};
this.authService.register(userData).subscribe(
  (response) => {
    this.toastr.success('Registration successful!');
    this.router.navigate(['/login']);
  },
  (error) => {
    this.toastr.error('Registration failed: ' + error.error.message);
  }
);
```

### login(body)

```typescript
login(body: any): Observable<any>
```

- **Endpoint**: POST /api/login
- **Use Case**: Authenticate user and obtain session token
- **Parameters**: Login credentials

```typescript
{
  username: string,
  password: string
}
```

- **Returns**: User data with role and authentication status
- **Example**:

```typescript
const credentials = {
  username: this.username,
  password: this.password,
};
this.authService.login(credentials).subscribe(
  (response) => {
    localStorage.setItem('user', JSON.stringify(response));
    if (response.role === 'ADMIN') {
      this.router.navigate(['/admin-dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  },
  (error) => {
    this.toastr.error('Login failed: Invalid credentials');
  }
);
```

### isLoggedIn()

```typescript
isLoggedIn(): boolean
```

- **Use Case**: Check if user is currently authenticated
- **Returns**: true if user data exists in localStorage, false otherwise
- **Example**:

```typescript
if (this.authService.isLoggedIn()) {
  // Show dashboard
} else {
  // Redirect to login
}
```

### getCurrentUser()

```typescript
getCurrentUser(): any
```

- **Use Case**: Get currently logged-in user data
- **Returns**: User object from localStorage
- **Example**:

```typescript
const currentUser = this.authService.getCurrentUser();
console.log('Welcome,', currentUser.username);
```

### logout()

```typescript
logout(): void
```

- **Use Case**: Clear user session and logout
- **Returns**: void (clears localStorage)
- **Example**:

```typescript
this.authService.logout();
this.router.navigate(['/auth']);
```

---

## 2. ProfileService

**File**: `src/app/services/profile.service.ts`

**Purpose**: Handle all user profile-related API calls (view, create, update profile data)

**Methods**:

### getProfileByUsername(username)

```typescript
getProfileByUsername(username: string): Observable<any>
```

- **Endpoint**: GET /api/usersinfo?username={username}
- **Use Case**: Fetch user profile data by username
- **Parameters**:
  - `username`: Username to lookup
- **Returns**: UserProfile object
- **Example**:

```typescript
this.profileService.getProfileByUsername('john_doe').subscribe(
  (profile) => {
    this.userProfile = profile;
    this.firstName = profile.firstName;
    this.lastName = profile.lastName;
    this.address = profile.address1;
  },
  (error) => {
    console.error('Failed to load profile:', error);
  }
);
```

### createProfile(profileData)

```typescript
createProfile(profileData: any): Observable<any>
```

- **Endpoint**: POST /api/usersinfo
- **Use Case**: Create a new user profile (usually called during registration)
- **Parameters**: Profile data object

```typescript
{
  userId: number,
  username: string,
  firstName: string,
  lastName: string,
  dob: string,
  pincode: string,
  address1: string,
  address2: string,
  city: string,
  state: string
}
```

- **Returns**: Created profile with ID
- **Example**:

```typescript
const profileData = {
  userId: 1,
  username: 'john_doe',
  firstName: 'John',
  lastName: 'Doe',
  dob: '1990-01-01',
  pincode: '560001',
  address1: '123 Main Street',
  city: 'Bangalore',
  state: 'Karnataka',
};
this.profileService.createProfile(profileData).subscribe(
  (response) => {
    this.toastr.success('Profile created successfully');
  },
  (error) => {
    this.toastr.error('Failed to create profile');
  }
);
```

### updateProfile(profileId, profileData)

```typescript
updateProfile(profileId: number, profileData: any): Observable<any>
```

- **Endpoint**: PUT /api/usersinfo/{id}
- **Use Case**: Update existing user profile
- **Parameters**:
  - `profileId`: Profile ID to update
  - `profileData`: Updated profile data
- **Returns**: Updated profile object
- **Example**:

```typescript
const updatedProfile = {
  firstName: 'John',
  lastName: 'Smith',
  dob: '1990-01-01',
  address1: '456 New Avenue',
  city: 'Bangalore',
  state: 'Karnataka',
};
this.profileService.updateProfile(this.profileId, updatedProfile).subscribe(
  (response) => {
    this.toastr.success('Profile updated successfully');
    this.userProfile = response;
  },
  (error) => {
    this.toastr.error('Failed to update profile');
  }
);
```

### getAllUsers()

```typescript
getAllUsers(): Observable<any[]>
```

- **Endpoint**: GET /api/admin/users
- **Use Case**: Get list of all user profiles (Admin only)
- **Returns**: Array of UserProfile objects
- **Example**:

```typescript
this.profileService.getAllUsers().subscribe(
  (users) => {
    this.allUsers = users;
    this.userCount = users.length;
  },
  (error) => {
    console.error('Failed to load users:', error);
  }
);
```

### lookupPincode(pincode)

```typescript
lookupPincode(pincode: string): Observable<any>
```

- **Endpoint**: POST /api/postalpincode
- **Use Case**: Lookup city and state for a given pincode
- **Parameters**:
  - `pincode`: 6-digit Indian postal code
- **Returns**: Object with city and state
- **Example**:

```typescript
this.profileService.lookupPincode('560001').subscribe(
  (response) => {
    this.city = response.city; // "Bangalore"
    this.state = response.state; // "Karnataka"
  },
  (error) => {
    this.toastr.error('Invalid pincode');
  }
);
```

---

## 3. AdminService

**File**: `src/app/services/admin.service.ts`

**Purpose**: Handle all admin-related API calls (user management)

**Methods**:

### getAllUsers()

```typescript
getAllUsers(): Observable<any[]>
```

- **Endpoint**: GET /api/admin/users
- **Use Case**: Get list of all users for admin dashboard
- **Returns**: Array of UserProfile objects
- **Permissions**: Admin role required
- **Example**:

```typescript
this.adminService.getAllUsers().subscribe(
  (users) => {
    this.users = users;
    this.totalUsers = users.length;
  },
  (error) => {
    console.error('Failed to load users:', error);
  }
);
```

### getUserById(userId)

```typescript
getUserById(userId: number): Observable<any>
```

- **Endpoint**: GET /api/admin/users/{id}
- **Use Case**: Get details of a specific user
- **Parameters**:
  - `userId`: ID of user to retrieve
- **Returns**: UserProfile object
- **Example**:

```typescript
this.adminService.getUserById(1).subscribe(
  (user) => {
    this.selectedUser = user;
  },
  (error) => {
    console.error('User not found');
  }
);
```

### deleteUser(userId)

```typescript
deleteUser(userId: number): Observable<any>
```

- **Endpoint**: DELETE /api/admin/users/{id}
- **Use Case**: Delete a user account (Admin only)
- **Parameters**:
  - `userId`: ID of user to delete
- **Returns**: Success message
- **Warning**: This action cannot be undone
- **Example**:

```typescript
if (confirm('Are you sure you want to delete this user?')) {
  this.adminService.deleteUser(userId).subscribe(
    (response) => {
      this.toastr.success('User deleted successfully');
      this.getAllUsers(); // Refresh list
    },
    (error) => {
      this.toastr.error('Failed to delete user');
    }
  );
}
```

### updateUserStatus(userId, active)

```typescript
updateUserStatus(userId: number, active: boolean): Observable<any>
```

- **Endpoint**: PATCH /api/admin/users/{id}/status
- **Use Case**: Activate or deactivate a user account
- **Parameters**:
  - `userId`: ID of user
  - `active`: true to activate, false to deactivate
- **Returns**: Updated user object
- **Example**:

```typescript
this.adminService.updateUserStatus(userId, false).subscribe(
  (response) => {
    this.toastr.success('User deactivated');
  },
  (error) => {
    this.toastr.error('Failed to update user status');
  }
);
```

---

## 4. ExternalService

**File**: `src/app/services/external.service.ts`

**Purpose**: Handle external API calls (pincode lookup via backend proxy)

**Methods**:

### lookupPincode(pincode)

```typescript
lookupPincode(pincode: string): Observable<any>
```

- **Endpoint**: POST /api/postalpincode
- **Use Case**: Lookup city and state for a given pincode
- **Parameters**:
  - `pincode`: 6-digit postal code
- **Returns**: Object with city and state information
- **Example**:

```typescript
this.externalService.lookupPincode('560001').subscribe(
  (response) => {
    console.log('City:', response.city); // Bangalore
    console.log('State:', response.state); // Karnataka
  },
  (error) => {
    console.error('Pincode lookup failed:', error);
  }
);
```

### isValidPincode(pincode)

```typescript
isValidPincode(pincode: string): boolean
```

- **Use Case**: Validate pincode format before API call
- **Parameters**:
  - `pincode`: Pincode to validate
- **Returns**: true if valid 6-digit pincode, false otherwise
- **Example**:

```typescript
if (this.externalService.isValidPincode(pincode)) {
  this.lookupPincode(pincode);
} else {
  this.toastr.error('Please enter a valid 6-digit pincode');
}
```

### lookupPincodeWithValidation(pincode)

```typescript
lookupPincodeWithValidation(pincode: string): Observable<any>
```

- **Use Case**: Combined validation and lookup in one method
- **Parameters**:
  - `pincode`: Pincode to lookup
- **Returns**: Observable with pincode lookup result
- **Throws**: Error if pincode format is invalid
- **Example**:

```typescript
try {
  this.externalService.lookupPincodeWithValidation(pincode).subscribe(
    (response) => {
      this.city = response.city;
      this.state = response.state;
    },
    (error) => {
      this.toastr.error('Failed to lookup pincode');
    }
  );
} catch (error) {
  this.toastr.error('Invalid pincode format');
}
```

---

## Usage in Components

### Example 1: Login Component (auth.ts)

```typescript
import { AuthService } from '../services/auth.service';

export class AuthComponent {
  username: string = '';
  password: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  login() {
    const credentials = { username: this.username, password: this.password };

    this.authService.login(credentials).subscribe(
      (response) => {
        localStorage.setItem('user', JSON.stringify(response));
        this.toastr.success('Login successful!');
        this.router.navigate(['/dashboard']);
      },
      (error) => {
        this.toastr.error('Login failed');
      }
    );
  }
}
```

### Example 2: Profile Component (profile.ts)

```typescript
import { ProfileService } from '../services/profile.service';
import { ExternalService } from '../services/external.service';

export class ProfileComponent {
  userProfile: any = {};
  pincode: string = '';

  constructor(
    private profileService: ProfileService,
    private externalService: ExternalService,
    private toastr: ToastrService
  ) {}

  loadProfile() {
    const username = this.getCurrentUsername(); // Get from auth
    this.profileService.getProfileByUsername(username).subscribe(
      (profile) => {
        this.userProfile = profile;
        this.pincode = profile.pincode;
      },
      (error) => {
        this.toastr.error('Failed to load profile');
      }
    );
  }

  updateProfile() {
    this.profileService.updateProfile(this.userProfile.id, this.userProfile).subscribe(
      (response) => {
        this.toastr.success('Profile updated!');
      },
      (error) => {
        this.toastr.error('Failed to update profile');
      }
    );
  }

  lookupCity() {
    this.externalService.lookupPincode(this.pincode).subscribe(
      (response) => {
        this.userProfile.city = response.city;
        this.userProfile.state = response.state;
      },
      (error) => {
        this.toastr.error('Invalid pincode');
      }
    );
  }
}
```

### Example 3: Admin Dashboard (admindashboard.ts)

```typescript
import { AdminService } from '../services/admin.service';

export class AdminDashboardComponent {
  users: any[] = [];

  constructor(private adminService: AdminService, private toastr: ToastrService) {}

  loadUsers() {
    this.adminService.getAllUsers().subscribe(
      (users) => {
        this.users = users;
      },
      (error) => {
        this.toastr.error('Failed to load users');
      }
    );
  }

  deleteUser(userId: number) {
    if (confirm('Delete this user?')) {
      this.adminService.deleteUser(userId).subscribe(
        (response) => {
          this.toastr.success('User deleted!');
          this.loadUsers();
        },
        (error) => {
          this.toastr.error('Failed to delete user');
        }
      );
    }
  }
}
```

---

## Common Patterns

### 1. Error Handling

```typescript
this.service.method().subscribe(
  (response) => {
    // Success
    this.toastr.success('Operation successful');
  },
  (error) => {
    // Error
    const errorMsg = error?.error?.message || 'An error occurred';
    this.toastr.error(errorMsg);
  }
);
```

### 2. Loading State

```typescript
this.isLoading = true;
this.service.method().subscribe(
  (response) => {
    this.data = response;
    this.isLoading = false;
  },
  (error) => {
    this.isLoading = false;
    this.toastr.error('Failed to load data');
  }
);
```

### 3. Chaining Calls

```typescript
this.authService.login(credentials).subscribe((user) => {
  this.profileService.getProfileByUsername(user.username).subscribe((profile) => {
    this.userProfile = profile;
  });
});
```

### 4. Using RxJS Operators

```typescript
import { map, catchError } from 'rxjs/operators';

this.profileService
  .getAllUsers()
  .pipe(
    map((users) => users.filter((u) => u.active)),
    catchError((error) => {
      console.error('Error:', error);
      return of([]);
    })
  )
  .subscribe((activeUsers) => {
    this.users = activeUsers;
  });
```

---

## API Endpoints Summary

| Method | Endpoint                     | Service         | Usage                   |
| ------ | ---------------------------- | --------------- | ----------------------- |
| POST   | /api/generate-captcha        | AuthService     | Generate CAPTCHA        |
| POST   | /api/validate-captcha        | AuthService     | Validate CAPTCHA        |
| POST   | /api/register                | AuthService     | User registration       |
| POST   | /api/login                   | AuthService     | User login              |
| GET    | /api/usersinfo               | ProfileService  | Get profile by username |
| POST   | /api/usersinfo               | ProfileService  | Create profile          |
| PUT    | /api/usersinfo/{id}          | ProfileService  | Update profile          |
| GET    | /api/admin/users             | AdminService    | Get all users           |
| DELETE | /api/admin/users/{id}        | AdminService    | Delete user             |
| PATCH  | /api/admin/users/{id}/status | AdminService    | Update user status      |
| POST   | /api/postalpincode           | ExternalService | Lookup pincode          |

---

## Best Practices

1. **Always inject services**: Use dependency injection in constructors
2. **Handle errors**: Always provide error handlers in subscribe
3. **Use typed responses**: Define interfaces for API responses
4. **Unsubscribe**: Use async pipe or unsubscribe in ngOnDestroy
5. **Show loading states**: Indicate to user when data is loading
6. **Validate input**: Check data before sending to API
7. **Use localStorage**: Store user data for persistence
8. **Toast notifications**: Provide user feedback for actions

---

## Troubleshooting

### Service not found

- Ensure the service is declared in module or providedIn: 'root'
- Check import statement in component

### API returns 401 (Unauthorized)

- User session expired
- Call authService.logout() and redirect to login

### CORS errors

- Backend proxy must be configured
- Check if backend is running on correct port

### Pincode lookup fails

- Verify pincode format (must be 6 digits)
- Check if external API is reachable
- Use isValidPincode() before calling API
