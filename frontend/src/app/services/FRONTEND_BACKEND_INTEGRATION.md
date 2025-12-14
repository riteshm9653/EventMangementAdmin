# Frontend-Backend Integration Guide

## Overview

This guide explains how your Angular frontend is integrated with your Spring Boot backend API.

---

## Architecture

```
┌─────────────────────────────┐
│   Angular Frontend          │
│   (localhost:4200)          │
└──────────────┬──────────────┘
               │
               │ HTTP Requests (JSON)
               ▼
┌─────────────────────────────┐
│  HTTP Interceptor           │
│  - Auth Headers             │
│  - Error Handling           │
│  - Session Management       │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│  Service Layer              │
│  - AuthService              │
│  - ProfileService           │
│  - AdminService             │
│  - ExternalService          │
└──────────────┬──────────────┘
               │
               │ HTTP + JSON
               ▼
┌─────────────────────────────┐
│  Spring Boot Backend        │
│  (localhost:9090)           │
│  - REST Controllers         │
│  - Business Logic           │
│  - Database Layer           │
└─────────────────────────────┘
```

---

## Base Configuration

**Frontend Base URL**: `http://localhost:9090/api`
**CORS Enabled**: Yes (@CrossOrigin on controllers)
**Content Type**: `application/json`

---

## Service Layer

### 1. AuthService

**File**: `src/app/services/auth.service.ts`
**Endpoints**:

- `GET /generate-captcha` → `generateCaptcha()`
- `POST /validate-captcha` → `validateCaptcha(captchaId, captchaText, username?)`
- `POST /register` → `register(registerData)`
- `POST /login` → `login(loginData)`

**Helper Methods**:

- `isLoggedIn(): boolean` - Check if user logged in
- `getCurrentUser(): CurrentUser` - Get stored user info
- `logout(): void` - Clear session

**Usage**:

```typescript
import { AuthService } from './services/auth.service';

constructor(private authService: AuthService) {}

login() {
  this.authService.login({ username: 'john', password: 'pass' }).subscribe(
    (response) => {
      if (response.success) {
        // User automatically stored in localStorage
        this.router.navigate(['/dashboard']);
      }
    },
    (error) => {
      console.error('Login failed:', error);
    }
  );
}
```

### 2. ProfileService

**File**: `src/app/services/profile.service.ts`
**Endpoints**:

- `GET /usersinfo?username={username}` → `getProfileByUsername(username)`
- `POST /usersinfo` → `createProfile(profileData)`
- `PUT /usersinfo/{id}` → `updateProfile(profileId, profileData)`
- `GET /admin/users` → `getAllUsers()`
- `POST /postalpincode` → `lookupPincode(pincode)`

**Usage**:

```typescript
import { ProfileService } from './services/profile.service';
import { UserProfile } from './services/api.models';

constructor(private profileService: ProfileService) {}

loadProfile() {
  this.profileService.getProfileByUsername('john').subscribe(
    (profile: UserProfile) => {
      this.userProfile = profile;
    },
    (error) => {
      console.error('Error:', error);
    }
  );
}

updateProfile() {
  this.profileService.updateProfile(1, this.userProfile).subscribe(
    (updated: UserProfile) => {
      console.log('Profile updated:', updated);
    }
  );
}

lookupCity() {
  this.profileService.lookupPincode('560001').subscribe(
    (response) => {
      console.log('City:', response.city); // "Bangalore"
      console.log('State:', response.state); // "Karnataka"
    }
  );
}
```

### 3. AdminService

**File**: `src/app/services/admin.service.ts`
**Endpoints**:

- `GET /admin/users` → `getAllUsers()`
- `GET /admin/users/{id}` → `getUserById(userId)`
- `DELETE /admin/users/{id}` → `deleteUser(userId)`
- `PATCH /admin/users/{id}/status` → `updateUserStatus(userId, active)`

**Usage**:

```typescript
import { AdminService } from './services/admin.service';

constructor(private adminService: AdminService) {}

loadUsers() {
  this.adminService.getAllUsers().subscribe(
    (users) => {
      this.users = users;
    }
  );
}

deactivateUser(userId: number) {
  this.adminService.updateUserStatus(userId, false).subscribe(
    (updated) => {
      console.log('User deactivated:', updated);
      this.loadUsers(); // Refresh list
    }
  );
}
```

### 4. ExternalService

**File**: `src/app/services/external.service.ts`
**Endpoints**:

- `POST /postalpincode` → `lookupPincode(pincode)`

**Helper Methods**:

- `isValidPincode(pincode): boolean` - Validate pincode format
- `lookupPincodeWithValidation(pincode)` - Combined validation + lookup

**Usage**:

```typescript
import { ExternalService } from './services/external.service';

constructor(private externalService: ExternalService) {}

lookupPincode() {
  if (!this.externalService.isValidPincode(this.pincode)) {
    console.error('Invalid pincode');
    return;
  }

  this.externalService.lookupPincode(this.pincode).subscribe(
    (response) => {
      this.city = response.city;
      this.state = response.state;
    }
  );
}
```

---

## Type Safety (TypeScript Interfaces)

**File**: `src/app/services/api.models.ts`

All API requests and responses are type-safe:

```typescript
// Login Request
interface LoginRequest {
  username: string;
  password: string;
}

// Login Response
interface LoginResponse {
  success: boolean;
  message: string;
  role: string | null;
  name: string | null;
  username: string | null;
  id: number | null;
}

// User Profile
interface UserProfile {
  id?: number;
  userId?: number;
  username: string;
  firstName: string;
  lastName: string;
  dob?: string;
  pincode?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  role?: string;
  active?: boolean;
}

// Pincode Response
interface PincodeResponse {
  city: string;
  state: string;
}
```

---

## HTTP Interceptor

**File**: `src/app/services/http.interceptor.ts`

The HTTP interceptor automatically handles:

1. **Authentication Headers**: Adds authorization token if available
2. **Content-Type**: Sets `application/json` for all requests
3. **Error Handling**:
   - 401 Unauthorized → Clear session, redirect to login
   - 403 Forbidden → Permission error
   - 404 Not Found → Resource not found
   - 500 Server Error → Server error message
4. **Session Management**: Clears localStorage on 401 errors

**Configuration in app.config.ts**:

```typescript
providers: [
  {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpConfigInterceptor,
    multi: true,
  },
];
```

---

## Local Storage Management

The following data is stored in localStorage:

| Key         | Value             | Set By                     | Cleared On          |
| ----------- | ----------------- | -------------------------- | ------------------- |
| `loggedIn`  | "true"            | AuthService.login()        | Logout or 401 error |
| `username`  | username          | AuthService.login/register | Logout or 401 error |
| `name`      | full name         | AuthService.login/register | Logout or 401 error |
| `userId`    | user id           | AuthService.login/register | Logout or 401 error |
| `role`      | "ADMIN" or "USER" | AuthService.login/register | Logout or 401 error |
| `authToken` | auth token        | AuthService.login/register | Logout or 401 error |

**Usage**:

```typescript
// Check if logged in
if (localStorage.getItem('loggedIn') === 'true') {
  const user = {
    username: localStorage.getItem('username'),
    role: localStorage.getItem('role'),
    userId: localStorage.getItem('userId'),
  };
}

// Clear on logout
localStorage.removeItem('loggedIn');
localStorage.removeItem('username');
// ... etc
```

---

## API Endpoints Summary

### Authentication (AuthService)

| Method | Endpoint            | Request                                | Response                              |
| ------ | ------------------- | -------------------------------------- | ------------------------------------- |
| GET    | `/generate-captcha` | -                                      | `{ captchaId, imageBase64 }`          |
| POST   | `/validate-captcha` | `{ username, captchaId, captchaText }` | `{ success, message, ... }`           |
| POST   | `/register`         | `{ name, username, password }`         | `{ success, message, role, id, ... }` |
| POST   | `/login`            | `{ username, password }`               | `{ success, message, role, id, ... }` |

### User Profiles (ProfileService)

| Method | Endpoint                         | Request       | Response          |
| ------ | -------------------------------- | ------------- | ----------------- |
| GET    | `/usersinfo?username={username}` | -             | `UserProfile`     |
| POST   | `/usersinfo`                     | `UserProfile` | `UserProfile`     |
| PUT    | `/usersinfo/{id}`                | `UserProfile` | `UserProfile`     |
| POST   | `/postalpincode`                 | `{ pincode }` | `{ city, state }` |

### Admin (AdminService)

| Method | Endpoint                   | Request      | Response        |
| ------ | -------------------------- | ------------ | --------------- |
| GET    | `/admin/users`             | -            | `UserProfile[]` |
| DELETE | `/admin/users/{id}`        | -            | Success message |
| PATCH  | `/admin/users/{id}/status` | `{ active }` | `UserProfile`   |

---

## Error Handling Pattern

**Recommended Error Handling**:

```typescript
import { ToastrService } from 'ngx-toastr';

constructor(
  private service: SomeService,
  private toastr: ToastrService
) {}

loadData() {
  this.isLoading = true;
  this.service.getData().subscribe(
    (data) => {
      // Success
      this.data = data;
      this.isLoading = false;
    },
    (error) => {
      // Error
      console.error('Error:', error);
      const errorMsg = error?.error?.message || error?.message || 'An error occurred';
      this.toastr.error(errorMsg);
      this.isLoading = false;
    }
  );
}
```

---

## Common Integration Patterns

### 1. Login Flow

```typescript
export class AuthComponent {
  username = '';
  password = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  login() {
    this.authService.login({ username: this.username, password: this.password }).subscribe(
      (response: LoginResponse) => {
        if (response.success) {
          this.toastr.success('Login successful!');
          // User data stored automatically by authService
          this.router.navigate(['/dashboard']);
        } else {
          this.toastr.error(response.message);
        }
      },
      (error) => {
        this.toastr.error('Login failed');
      }
    );
  }
}
```

### 2. Profile Update Flow

```typescript
export class ProfileComponent {
  profile: UserProfile = {};

  constructor(
    private profileService: ProfileService,
    private externalService: ExternalService,
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    const username = localStorage.getItem('username') || '';
    this.profileService.getProfileByUsername(username).subscribe(
      (data: UserProfile) => {
        this.profile = data;
      },
      (error) => {
        this.toastr.error('Failed to load profile');
      }
    );
  }

  lookupCity() {
    if (!this.externalService.isValidPincode(this.profile.pincode)) {
      this.toastr.error('Invalid pincode');
      return;
    }

    this.externalService.lookupPincode(this.profile.pincode).subscribe(
      (response: PincodeResponse) => {
        this.profile.city = response.city;
        this.profile.state = response.state;
      },
      (error) => {
        this.toastr.error('Pincode lookup failed');
      }
    );
  }

  saveProfile() {
    this.profileService.updateProfile(this.profile.id, this.profile).subscribe(
      (updated: UserProfile) => {
        this.profile = updated;
        this.toastr.success('Profile updated!');
      },
      (error) => {
        this.toastr.error('Failed to update profile');
      }
    );
  }
}
```

### 3. Admin User Management Flow

```typescript
export class AdminDashboardComponent {
  users: UserProfile[] = [];
  isLoading = false;

  constructor(private adminService: AdminService, private toastr: ToastrService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.adminService.getAllUsers().subscribe(
      (data: UserProfile[]) => {
        this.users = data;
        this.isLoading = false;
      },
      (error) => {
        this.toastr.error('Failed to load users');
        this.isLoading = false;
      }
    );
  }

  deleteUser(userId: number) {
    if (!confirm('Are you sure?')) return;

    this.adminService.deleteUser(userId).subscribe(
      () => {
        this.toastr.success('User deleted');
        this.loadUsers();
      },
      (error) => {
        this.toastr.error('Failed to delete user');
      }
    );
  }

  deactivateUser(userId: number) {
    this.adminService.updateUserStatus(userId, false).subscribe(
      (updated: UserProfile) => {
        this.toastr.success('User deactivated');
        this.loadUsers();
      },
      (error) => {
        this.toastr.error('Failed to update user');
      }
    );
  }
}
```

---

## Backend Requirements

Ensure your Spring Boot backend has:

1. **@CrossOrigin Annotation** on all controllers

   ```java
   @RestController
   @RequestMapping("/api")
   @CrossOrigin
   public class YourController { ... }
   ```

2. **Correct Response Types**

   - All endpoints return JSON
   - LoginResponse with specific fields
   - UserProfile with proper structure
   - PincodeResponse with city and state

3. **Proper Status Codes**

   - 200 OK for success
   - 400 Bad Request for validation errors
   - 401 Unauthorized for auth failures
   - 403 Forbidden for permission errors
   - 404 Not Found for missing resources
   - 500 Internal Server Error for server errors

4. **Running on Port 9090**
   ```properties
   # application.properties
   server.port=9090
   ```

---

## Testing the Integration

### 1. Start Backend

```bash
cd Task
mvn spring-boot:run
# Backend running on http://localhost:9090
```

### 2. Start Frontend

```bash
cd frontend
npm install
ng serve
# Frontend running on http://localhost:4200
```

### 3. Test Login Flow

```
1. Navigate to http://localhost:4200/auth
2. Click "Generate CAPTCHA"
3. Enter CAPTCHA, username, password
4. Click login
5. Should redirect to dashboard with user data
```

### 4. Check Network Requests

```
DevTools → Network tab
All requests should go to http://localhost:9090/api/*
Content-Type: application/json
Status: 200 for success
```

### 5. Check Local Storage

```
DevTools → Application → Local Storage
Should contain: loggedIn, username, name, userId, role, authToken
```

---

## Troubleshooting

### CORS Errors

**Problem**: "Access to XMLHttpRequest blocked by CORS policy"
**Solution**: Add `@CrossOrigin` to backend controllers

```java
@RestController
@RequestMapping("/api")
@CrossOrigin // Add this
public class AuthController { ... }
```

### 401 Unauthorized

**Problem**: Getting 401 on every request
**Solution**:

1. Check if @CrossOrigin is enabled
2. Verify authentication logic in backend
3. Check if token is being sent correctly in interceptor
4. Check localStorage for authToken

### CAPTCHA Not Loading

**Problem**: CAPTCHA image not displaying
**Solution**:

1. Verify CaptchaService is generating image correctly
2. Check if imageBase64 is valid base64 string
3. In template: `<img [src]="'data:image/png;base64,' + captchaImage">`

### Profile Not Found

**Problem**: 404 when fetching profile
**Solution**:

1. Ensure profile exists in database for user
2. Verify username parameter is correct
3. Check UserProfileRepository.findByUsername() method

### Pincode Lookup Fails

**Problem**: Error when looking up pincode
**Solution**:

1. Verify pincode is 6 digits
2. Check if external API is accessible
3. Add error handling in component

---

## Next Steps

1. **Test all endpoints** in browser console or Postman
2. **Update components** to use proper type-safe service calls
3. **Add loading states** to prevent duplicate requests
4. **Implement error boundaries** for better UX
5. **Add route guards** to protect admin routes
6. **Set up logging** for debugging
