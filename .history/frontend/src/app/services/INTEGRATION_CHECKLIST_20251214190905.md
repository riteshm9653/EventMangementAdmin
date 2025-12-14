# Frontend-Backend Integration Checklist

## ✅ Frontend Setup

### Services Created

- [x] AuthService (`auth.service.ts`)
- [x] ProfileService (`profile.service.ts`)
- [x] AdminService (`admin.service.ts`)
- [x] ExternalService (`external.service.ts`)

### Type Safety

- [x] API Models Interface (`api.models.ts`)
  - CaptchaResponse
  - LoginRequest, LoginResponse
  - RegisterRequest
  - ValidateCaptchaRequest
  - UserProfile
  - PincodeResponse
  - CurrentUser

### HTTP Configuration

- [x] HTTP Interceptor (`http.interceptor.ts`)
  - Authentication header handling
  - Error handling (401, 403, 404, 500)
  - CORS support
  - Content-Type setup

### App Configuration

- [x] Updated `app.config.ts`
  - Registered HTTP_INTERCEPTORS
  - Configured HttpClient
  - Setup Toastr notifications
  - Font Awesome icons

### Documentation

- [x] SERVICES_GUIDE.md (Usage examples for all services)
- [x] FRONTEND_BACKEND_INTEGRATION.md (This integration guide)

---

## 🔧 Backend Requirements

### Check Backend Configuration

- [ ] Port 9090 configured in `application.properties`

  ```properties
  server.port=9090
  ```

- [ ] @CrossOrigin enabled on all controllers

  ```java
  @RestController
  @RequestMapping("/api")
  @CrossOrigin  // ✅ Required
  public class AuthController { ... }
  ```

- [ ] AuthController endpoints implemented

  - [ ] GET `/api/generate-captcha`
  - [ ] POST `/api/validate-captcha`
  - [ ] POST `/api/register`
  - [ ] POST `/api/login`

- [ ] UserProfileController endpoints implemented

  - [ ] GET `/api/usersinfo?username={username}`
  - [ ] POST `/api/usersinfo`
  - [ ] PUT `/api/usersinfo/{id}`
  - [ ] GET `/api/admin/users`
  - [ ] POST `/api/postalpincode`

- [ ] Proper response types
  - [ ] LoginResponse: `{ success, message, role, name, username, id }`
  - [ ] UserProfile: with all required fields
  - [ ] PincodeResponse: `{ city, state }`
  - [ ] Error responses with appropriate HTTP status

---

## 🚀 Running the Application

### Step 1: Start Backend

```bash
cd Task
mvn spring-boot:run
```

**Expected**: "Started TaskApplication in X.XXX seconds" on port 9090

### Step 2: Start Frontend

```bash
cd frontend
ng serve
```

**Expected**: "Application bundle generated successfully" on port 4200

### Step 3: Open Browser

Navigate to: `http://localhost:4200`

---

## 🧪 Testing Integration

### Test 1: CAPTCHA Generation

```typescript
// In browser console:
// 1. Navigate to Auth page
// 2. Click "Generate CAPTCHA"
// 3. Check Network tab → /api/generate-captcha
// 4. Response should have captchaId and imageBase64
```

### Test 2: User Registration

```typescript
// 1. Fill registration form
// 2. Enter CAPTCHA
// 3. Click Register
// 4. Check Network tab → /api/register
// 5. Check localStorage → should have user data
```

### Test 3: User Login

```typescript
// 1. Go to login page
// 2. Enter valid credentials
// 3. Click Login
// 4. Check Network tab → /api/login
// 5. Should redirect to dashboard
// 6. Check localStorage → loggedIn = true
```

### Test 4: Profile Load

```typescript
// 1. After login, go to profile page
// 2. Check Network tab → /api/usersinfo?username=xxx
// 3. Profile data should display
```

### Test 5: Pincode Lookup

```typescript
// 1. In profile page, enter pincode: 560001
// 2. Click lookup
// 3. Check Network tab → /api/postalpincode
// 4. Should show city and state
```

### Test 6: Admin Functions (if admin user)

```typescript
// 1. Go to admin dashboard
// 2. Check Network tab → /api/admin/users
// 3. Should display all users
// 4. Try delete/deactivate user
```

---

## 📊 Network Verification Checklist

When testing, verify in DevTools → Network tab:

### General

- [ ] All requests go to `http://localhost:9090/api/*`
- [ ] Content-Type header is `application/json`
- [ ] Responses are JSON (not HTML)
- [ ] Status codes are correct (200, 400, 401, 500, etc.)

### Authentication

- [ ] Login request receives 200 status
- [ ] Response contains user data (id, username, role, name)
- [ ] localStorage gets populated with user data
- [ ] Subsequent requests may include Authorization header

### Errors

- [ ] 401 Unauthorized clears localStorage
- [ ] 404 Not Found shows appropriate message
- [ ] 500 Server Error shows error message
- [ ] Error messages display in toast notifications

---

## 🎯 Component Integration Template

Use this template when updating components to use services:

```typescript
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { ProfileService } from '../services/profile.service';
import { AdminService } from '../services/admin.service';
import { ExternalService } from '../services/external.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { UserProfile, LoginResponse } from '../services/api.models';

@Component({
  selector: 'app-your-component',
  templateUrl: './your-component.html',
  styleUrls: ['./your-component.css'],
})
export class YourComponent implements OnInit {
  isLoading = false;
  data: any;

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private adminService: AdminService,
    private externalService: ExternalService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/auth']);
      return;
    }

    // Load initial data
    this.loadData();
  }

  loadData() {
    this.isLoading = true;

    // Use service method
    this.profileService.getProfileByUsername(this.getCurrentUsername()).subscribe(
      (profile: UserProfile) => {
        this.data = profile;
        this.isLoading = false;
      },
      (error) => {
        const errorMsg = error?.message || 'Failed to load data';
        this.toastr.error(errorMsg);
        this.isLoading = false;
      }
    );
  }

  getCurrentUsername(): string {
    const user = this.authService.getCurrentUser();
    return user.username || '';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
```

---

## 🐛 Common Issues & Solutions

### Issue 1: CORS Error

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution**: Add `@CrossOrigin` to backend controller

### Issue 2: 404 on /api/generate-captcha

```
GET http://localhost:9090/api/generate-captcha 404
```

**Solution**: Verify endpoint exists in AuthController

### Issue 3: CAPTCHA image not showing

```
<img> shows broken image
```

**Solution**: Ensure imageBase64 is valid. Use template:

```html
<img [src]="'data:image/png;base64,' + captchaImage" />
```

### Issue 4: localStorage not populated after login

```
localStorage empty after successful login
```

**Solution**: Check AuthService login() method is storing data:

```typescript
localStorage.setItem('loggedIn', 'true');
localStorage.setItem('username', response.username);
// ... etc
```

### Issue 5: 401 Unauthorized on every request

```
Every API request returns 401
```

**Solution**:

1. Check if authentication is implemented in backend
2. Verify token/session is being sent correctly
3. Check interceptor is adding auth headers

---

## 📋 Final Verification

Before declaring integration complete:

### Frontend

- [ ] All services created with type safety
- [ ] HTTP interceptor configured
- [ ] App config updated with interceptor
- [ ] No TypeScript compilation errors
- [ ] Services inject into components correctly

### Backend

- [ ] All endpoints return correct JSON structure
- [ ] @CrossOrigin enabled on all controllers
- [ ] Proper HTTP status codes
- [ ] Running on port 9090
- [ ] No CORS errors in console

### Integration

- [ ] Can generate CAPTCHA
- [ ] Can register new user
- [ ] Can login with valid credentials
- [ ] User data stored in localStorage
- [ ] Can fetch and update profile
- [ ] Can lookup pincode
- [ ] Admin functions work (if admin)
- [ ] Logout clears session

---

## 📚 Documentation Files

1. **SERVICES_GUIDE.md** - How to use each service in components
2. **FRONTEND_BACKEND_INTEGRATION.md** - Complete integration overview
3. **INTEGRATION_CHECKLIST.md** - This file
4. **API Models** - Type definitions for all API calls

---

## 🎓 Quick Reference

### Start Both Services

```bash
# Terminal 1: Backend
cd Task && mvn spring-boot:run

# Terminal 2: Frontend
cd frontend && ng serve
```

### Access Application

- Frontend: http://localhost:4200
- Backend API: http://localhost:9090/api
- DevTools Network: See all API calls

### Check Integration Status

```typescript
// In browser console:
localStorage.getItem('loggedIn'); // Should be "true" after login
localStorage.getItem('username'); // Should have username
fetch('http://localhost:9090/api/generate-captcha'); // Should work
```

---

## 📞 Support

If integration fails:

1. Check this checklist systematically
2. Review console for errors (Network tab)
3. Check backend logs
4. Verify CORS is enabled on backend
5. Verify endpoints return correct JSON structure
6. Check ports (9090 backend, 4200 frontend)
