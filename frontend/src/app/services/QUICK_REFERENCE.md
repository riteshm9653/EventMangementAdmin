# Frontend-Backend Integration Quick Reference

## 🚀 Quick Start (5 Minutes)

### Step 1: Start Backend (Terminal 1)

```bash
cd Task
mvn spring-boot:run
# Wait for: "Started TaskApplication in X.XXX seconds"
```

### Step 2: Start Frontend (Terminal 2)

```bash
cd frontend
ng serve
# Navigate to: http://localhost:4200
```

### Step 3: Test Login

1. Go to Auth page
2. Generate CAPTCHA
3. Enter credentials
4. Click Login
5. Should redirect to dashboard

---

## 📡 Services at a Glance

### AuthService

```typescript
import { AuthService } from './services/auth.service';

// Generate CAPTCHA
this.authService.generateCaptcha().subscribe(res => {
  console.log(res); // { captchaId, imageBase64 }
});

// Validate CAPTCHA
this.authService.validateCaptcha(id, text).subscribe(res => {
  console.log(res); // { success: true, message: "..." }
});

// Register
this.authService.register({ name, username, password }).subscribe(res => {
  console.log(res); // { success, id, username, role, ... }
});

// Login
this.authService.login({ username, password }).subscribe(res => {
  console.log(res); // User data + stored in localStorage
});

// Check login
if (this.authService.isLoggedIn()) { ... }

// Get user
const user = this.authService.getCurrentUser();

// Logout
this.authService.logout();
```

### ProfileService

```typescript
import { ProfileService } from './services/profile.service';
import { UserProfile } from './services/api.models';

// Get profile
this.profileService.getProfileByUsername('john').subscribe((p: UserProfile) => {
  console.log(p); // Full profile object
});

// Create profile
this.profileService.createProfile({...}).subscribe(res => {
  console.log(res); // Created profile
});

// Update profile
this.profileService.updateProfile(1, {...}).subscribe(res => {
  console.log(res); // Updated profile
});

// Get all users (admin)
this.profileService.getAllUsers().subscribe(users => {
  console.log(users); // Array of UserProfile
});

// Lookup pincode
this.profileService.lookupPincode('560001').subscribe(res => {
  console.log(res); // { city: "Bangalore", state: "Karnataka" }
});
```

### AdminService

```typescript
import { AdminService } from './services/admin.service';

// Get all users
this.adminService.getAllUsers().subscribe((users) => {
  console.log(users); // All users
});

// Get single user
this.adminService.getUserById(1).subscribe((user) => {
  console.log(user); // User profile
});

// Delete user
this.adminService.deleteUser(1).subscribe((res) => {
  console.log(res); // Success message
});

// Toggle active status
this.adminService.updateUserStatus(1, false).subscribe((res) => {
  console.log(res); // Updated user
});
```

### ExternalService

```typescript
import { ExternalService } from './services/external.service';

// Lookup pincode
this.externalService.lookupPincode('560001').subscribe((res) => {
  console.log(res); // { city, state }
});

// Validate format
if (this.externalService.isValidPincode('560001')) {
  // Valid 6-digit pincode
}

// Combined validation + lookup
this.externalService.lookupPincodeWithValidation('560001').subscribe((res) => {
  console.log(res); // { city, state }
});
```

---

## 📊 API Endpoints

| Method | Endpoint                   | Service         | Returns                           |
| ------ | -------------------------- | --------------- | --------------------------------- |
| GET    | `/generate-captcha`        | AuthService     | `{ captchaId, imageBase64 }`      |
| POST   | `/validate-captcha`        | AuthService     | `{ success, message }`            |
| POST   | `/register`                | AuthService     | `{ success, id, username, role }` |
| POST   | `/login`                   | AuthService     | `{ success, id, username, role }` |
| GET    | `/usersinfo?username=X`    | ProfileService  | `UserProfile`                     |
| POST   | `/usersinfo`               | ProfileService  | `UserProfile`                     |
| PUT    | `/usersinfo/{id}`          | ProfileService  | `UserProfile`                     |
| GET    | `/admin/users`             | AdminService    | `UserProfile[]`                   |
| DELETE | `/admin/users/{id}`        | AdminService    | Success                           |
| PATCH  | `/admin/users/{id}/status` | AdminService    | `UserProfile`                     |
| POST   | `/postalpincode`           | ExternalService | `{ city, state }`                 |

---

## 💾 LocalStorage Keys

After login, these are stored:

```typescript
localStorage.getItem('loggedIn'); // "true"
localStorage.getItem('username'); // "john_doe"
localStorage.getItem('name'); // "John Doe"
localStorage.getItem('userId'); // "1"
localStorage.getItem('role'); // "ADMIN" or "USER"
localStorage.getItem('authToken'); // "1" (or token)
```

Clear all on logout:

```typescript
localStorage.clear();
```

---

## 🧪 Testing in Console

```javascript
// Test backend connectivity
fetch('http://localhost:9090/api/generate-captcha')
  .then((r) => r.json())
  .then((d) => console.log(d)); // Should work

// Check stored user
console.log(localStorage.getItem('username'));

// Get current user
const user = {
  username: localStorage.getItem('username'),
  role: localStorage.getItem('role'),
  userId: localStorage.getItem('userId'),
};
console.log(user);
```

---

## 🔍 DevTools Debugging

### Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Perform action (login, save profile, etc.)
4. Check requests:
   - ✅ URL: `http://localhost:9090/api/...`
   - ✅ Status: 200 (or 400, 401 for errors)
   - ✅ Content-Type: application/json
   - ✅ Response: JSON data

### Console Errors

```
❌ CORS error → Add @CrossOrigin to backend
❌ 404 error → Endpoint doesn't exist
❌ 500 error → Server error, check backend logs
❌ TypeError → Type mismatch, check api.models.ts
```

### LocalStorage

1. Open DevTools → Application
2. Go to Local Storage
3. Select localhost:4200
4. View stored user data

---

## ⚙️ Configuration Files

### app.config.ts

```typescript
// Interceptor registered here
{
  provide: HTTP_INTERCEPTORS,
  useClass: HttpConfigInterceptor,
  multi: true,
}
```

### http.interceptor.ts

- Adds auth headers
- Handles errors
- Clears session on 401
- Sets Content-Type

### api.models.ts

```typescript
// All type definitions here
interface UserProfile { ... }
interface LoginResponse { ... }
interface PincodeResponse { ... }
// ... etc
```

---

## 🐛 Common Errors & Fixes

| Error                       | Cause                        | Fix                                 |
| --------------------------- | ---------------------------- | ----------------------------------- |
| `CORS error`                | Backend missing @CrossOrigin | Add `@CrossOrigin` to controller    |
| `404 error`                 | Endpoint doesn't exist       | Check endpoint path matches backend |
| `Cannot read username`      | Not logged in                | Check localStorage, login first     |
| `Type 'any' not assignable` | Missing interface            | Import type from api.models.ts      |
| `RxJS error`                | Observable not subscribed    | Add .subscribe() to service call    |
| `Blank page`                | Router guard missing         | Check app.routes.ts for routing     |

---

## 📝 Component Template

```typescript
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { ProfileService } from '../services/profile.service';
import { ToastrService } from 'ngx-toastr';
import { UserProfile } from '../services/api.models';

@Component({
  selector: 'app-example',
  templateUrl: './example.html',
  styleUrls: ['./example.css'],
})
export class ExampleComponent implements OnInit {
  data: UserProfile;
  isLoading = false;

  constructor(private profileService: ProfileService, private toastr: ToastrService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.profileService.getProfileByUsername('john').subscribe(
      (profile: UserProfile) => {
        this.data = profile;
        this.isLoading = false;
      },
      (error) => {
        this.toastr.error('Error: ' + error.message);
        this.isLoading = false;
      }
    );
  }

  saveData() {
    this.profileService.updateProfile(this.data.id, this.data).subscribe(
      (updated: UserProfile) => {
        this.data = updated;
        this.toastr.success('Saved!');
      },
      (error) => {
        this.toastr.error('Save failed');
      }
    );
  }
}
```

---

## 🎯 Workflow Examples

### Login Workflow

```
User enters credentials
     ↓
AuthService.login()
     ↓
HTTP POST /api/login
     ↓
Response: { success: true, id: 1, username: "john", role: "USER" }
     ↓
localStorage populated automatically
     ↓
Router navigates to /dashboard
```

### Profile Update Workflow

```
User loads profile page
     ↓
ProfileService.getProfileByUsername("john")
     ↓
HTTP GET /api/usersinfo?username=john
     ↓
Response: UserProfile object
     ↓
Display in form
     ↓
User edits and clicks save
     ↓
ProfileService.updateProfile(id, data)
     ↓
HTTP PUT /api/usersinfo/1
     ↓
Success! Toast notification
```

### Pincode Lookup Workflow

```
User enters pincode "560001"
     ↓
ExternalService.lookupPincode("560001")
     ↓
HTTP POST /api/postalpincode with { pincode: "560001" }
     ↓
Backend calls external API
     ↓
Response: { city: "Bangalore", state: "Karnataka" }
     ↓
Auto-fill city and state fields
```

---

## 📚 Documentation Files

| File                              | Purpose                |
| --------------------------------- | ---------------------- |
| `SERVICES_GUIDE.md`               | Detailed service usage |
| `FRONTEND_BACKEND_INTEGRATION.md` | Complete guide         |
| `INTEGRATION_CHECKLIST.md`        | Setup & testing steps  |
| `api.models.ts`                   | Type definitions       |
| `http.interceptor.ts`             | HTTP configuration     |

---

## ✅ Integration Status

- [x] Services created with type safety
- [x] HTTP interceptor configured
- [x] Error handling implemented
- [x] LocalStorage management
- [x] CORS support
- [x] Documentation complete
- [x] Type definitions all endpoints
- [x] Error handling patterns
- [x] Usage examples provided
- [x] Testing guide included

**Ready to use! Start backend and frontend, then test.**

---

## 🆘 Troubleshooting

### Services not injecting?

```
Error: NullInjectorError: No provider for AuthService
```

Fix: Check service is `providedIn: 'root'` in @Injectable

### Type errors on responses?

```
Type 'any' is not assignable to type 'UserProfile'
```

Fix: Import and use correct type from api.models.ts

### localStorage not persisting?

```
localStorage.getItem('username') returns null after page refresh
```

Fix: Check AuthService.login() method stores data in localStorage

### API returns 404?

```
GET http://localhost:9090/api/xyz 404 (Not Found)
```

Fix: Check endpoint path matches backend controller mapping

### Getting 401 everywhere?

```
Every request returns 401 Unauthorized
```

Fix: Check backend authentication configuration and @CrossOrigin

---
