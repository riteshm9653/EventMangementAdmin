# 🧪 API Testing Guide - ISG Task Management System

## Quick Start Testing

### Prerequisites

- Backend running on `http://localhost:9090`
- Frontend running on `http://localhost:4200`
- PostgreSQL database running (login database)
- Postman or similar API testing tool (optional)

---

## ✅ Test Suite 1: Authentication Flow

### Test 1.1: Generate CAPTCHA

**Status:** Should return CAPTCHA image and ID

```bash
curl -X GET http://localhost:9090/api/generate-captcha
```

**Expected Response:**

```json
{
  "captchaId": "550e8400-e29b-41d4-a716-446655440000",
  "imageBase64": "iVBORw0KGgoAAAANSUhEU..."
}
```

**✅ What to Check:**

- Response contains `captchaId` (UUID format)
- Response contains `imageBase64` (long Base64 encoded string)
- HTTP Status: 200

---

### Test 1.2: Validate CAPTCHA (Valid)

**Status:** Should validate correct CAPTCHA

```bash
# First, generate a CAPTCHA to get the ID and code
# Then validate it with the correct code
curl -X POST http://localhost:9090/api/validate-captcha \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "captchaId": "550e8400-e29b-41d4-a716-446655440000",
    "captchaText": "ABC123"
  }'
```

**Expected Response (Valid):**

```json
{
  "success": true,
  "message": "Captcha Valid",
  "role": null,
  "name": null,
  "username": null,
  "id": null
}
```

**✅ What to Check:**

- `success` is `true`
- `message` is "Captcha Valid"
- HTTP Status: 200

---

### Test 1.3: Validate CAPTCHA (Invalid)

**Status:** Should reject incorrect CAPTCHA

```bash
curl -X POST http://localhost:9090/api/validate-captcha \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "captchaId": "550e8400-e29b-41d4-a716-446655440000",
    "captchaText": "WRONGCODE"
  }'
```

**Expected Response (Invalid):**

```json
{
  "success": false,
  "message": "Invalid Captcha",
  "role": null,
  "name": null,
  "username": null,
  "id": null
}
```

**✅ What to Check:**

- `success` is `false`
- `message` is "Invalid Captcha"
- HTTP Status: 200

---

### Test 1.4: Register New User

**Status:** Should create User + UserProfile atomically

```bash
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "username": "john_doe_123",
    "password": "securePassword123"
  }'
```

**Expected Response (Success):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "role": "USER",
  "name": "John Doe",
  "username": "john_doe_123",
  "id": 1
}
```

**✅ What to Check:**

- `success` is `true`
- `role` is "USER"
- `id` is returned (not null)
- `name` and `username` match request
- HTTP Status: 200

**Database Check (PostgreSQL):**

```sql
-- Check users table
SELECT * FROM users WHERE username = 'john_doe_123';
-- Expected: id=1, name='John Doe', role='USER'

-- Check user_profile table
SELECT * FROM user_profile WHERE username = 'john_doe_123';
-- Expected: user_id=1, first_name='John', last_name='Doe', role='USER', active=true
```

---

### Test 1.5: Register with Duplicate Username

**Status:** Should fail with duplicate username error

```bash
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "username": "john_doe_123",
    "password": "anotherPassword123"
  }'
```

**Expected Response (Failure):**

```json
{
  "success": false,
  "message": "Registration failed: [error details about duplicate key]",
  "role": null,
  "name": null,
  "username": null,
  "id": null
}
```

**✅ What to Check:**

- `success` is `false`
- `message` contains "Registration failed"
- HTTP Status: 200

---

### Test 1.6: Login with Valid Credentials

**Status:** Should return user info with role

```bash
curl -X POST http://localhost:9090/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe_123",
    "password": "securePassword123",
    "role": "USER"
  }'
```

**Expected Response (Success):**

```json
{
  "success": true,
  "message": "Login Successful",
  "role": "USER",
  "name": "John Doe",
  "username": "john_doe_123",
  "id": 1
}
```

**✅ What to Check:**

- `success` is `true`
- `role` is "USER"
- `id` is returned
- Password is BCrypt encoded (not plain text in DB)
- HTTP Status: 200

---

### Test 1.7: Login with Invalid Credentials

**Status:** Should reject invalid password

```bash
curl -X POST http://localhost:9090/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe_123",
    "password": "wrongPassword123",
    "role": "USER"
  }'
```

**Expected Response (Failure):**

```json
{
  "success": false,
  "message": "Invalid username or password",
  "role": null,
  "name": null,
  "username": null,
  "id": null
}
```

**✅ What to Check:**

- `success` is `false`
- `message` is "Invalid username or password"
- HTTP Status: 200

---

## ✅ Test Suite 2: User Profile APIs

### Test 2.1: Get User Profile by Username

**Status:** Should retrieve profile data

```bash
curl -X GET "http://localhost:9090/api/usersinfo?username=john_doe_123"
```

**Expected Response (Found):**

```json
{
  "id": 1,
  "userId": 1,
  "username": "john_doe_123",
  "firstName": "John",
  "lastName": "Doe",
  "dob": null,
  "pincode": null,
  "address1": null,
  "address2": null,
  "city": null,
  "state": null,
  "role": "USER",
  "active": true
}
```

**✅ What to Check:**

- `userId` matches the User ID
- `firstName` and `lastName` are split correctly from full name
- `role` is "USER"
- `active` is `true`
- HTTP Status: 200

---

### Test 2.2: Get Non-Existent Profile

**Status:** Should return 404

```bash
curl -X GET "http://localhost:9090/api/usersinfo?username=nonexistent_user"
```

**Expected Response:**

```json
{
  "message": "Profile not found"
}
```

**✅ What to Check:**

- `message` is "Profile not found"
- HTTP Status: 404

---

### Test 2.3: Update User Profile

**Status:** Should update profile with new details

```bash
curl -X PUT http://localhost:9090/api/usersinfo/1 \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "username": "john_doe_123",
    "firstName": "John",
    "lastName": "Doe",
    "dob": "1990-01-15",
    "pincode": "560001",
    "address1": "123 Main Street",
    "address2": "Apt 4B",
    "city": "Bangalore",
    "state": "Karnataka",
    "role": "USER",
    "active": true
  }'
```

**Expected Response:**

```json
{
  "id": 1,
  "userId": 1,
  "username": "john_doe_123",
  "firstName": "John",
  "lastName": "Doe",
  "dob": "1990-01-15",
  "pincode": "560001",
  "address1": "123 Main Street",
  "address2": "Apt 4B",
  "city": "Bangalore",
  "state": "Karnataka",
  "role": "USER",
  "active": true
}
```

**✅ What to Check:**

- All fields are updated correctly
- `dob` is stored in YYYY-MM-DD format
- `pincode` is stored as string
- HTTP Status: 200

**Database Check:**

```sql
SELECT * FROM user_profile WHERE id = 1;
-- Expected: All fields populated with updated values
```

---

## ✅ Test Suite 3: Admin APIs

### Test 3.1: Get All Users

**Status:** Should return list of all user profiles

```bash
curl -X GET "http://localhost:9090/api/admin/users"
```

**Expected Response:**

```json
[
  {
    "id": 1,
    "userId": 1,
    "username": "john_doe_123",
    "firstName": "John",
    "lastName": "Doe",
    "dob": "1990-01-15",
    "pincode": "560001",
    "address1": "123 Main Street",
    "address2": "Apt 4B",
    "city": "Bangalore",
    "state": "Karnataka",
    "role": "USER",
    "active": true
  },
  {
    "id": 2,
    "userId": 2,
    "username": "jane_smith",
    "firstName": "Jane",
    "lastName": "Smith",
    "dob": "1992-05-20",
    "pincode": "560002",
    "address1": "456 Oak Avenue",
    "address2": "Suite 300",
    "city": "Bangalore",
    "state": "Karnataka",
    "role": "USER",
    "active": true
  }
]
```

**✅ What to Check:**

- Returns array of all UserProfile objects
- Each profile has complete data
- HTTP Status: 200
- Total count matches users in database

**Database Check:**

```sql
SELECT COUNT(*) FROM user_profile;
-- Expected: Matches number of items in API response
```

---

## ✅ Test Suite 4: External APIs

### Test 4.1: Postal Pincode Lookup (Valid)

**Status:** Should fetch city and state from external API

```bash
curl -X POST http://localhost:9090/api/postalpincode \
  -H "Content-Type: application/json" \
  -d '{
    "pincode": "560001"
  }'
```

**Expected Response:**

```json
{
  "city": "Bangalore",
  "state": "Karnataka"
}
```

**✅ What to Check:**

- `city` contains valid city name
- `state` contains valid state name
- HTTP Status: 200
- External API (https://api.postalpincode.in) is accessible

---

### Test 4.2: Postal Pincode Lookup (Invalid)

**Status:** Should handle invalid pincode

```bash
curl -X POST http://localhost:9090/api/postalpincode \
  -H "Content-Type: application/json" \
  -d '{
    "pincode": "999999"
  }'
```

**Expected Response:**

```json
{
  "message": "Invalid pincode or data not found"
}
```

**✅ What to Check:**

- `message` indicates invalid pincode
- HTTP Status: 404

---

## ✅ Test Suite 5: Frontend Integration

### Test 5.1: Complete Registration Flow

**What Should Happen:**

1. User navigates to `/auth`
2. User clicks "Register" tab
3. System calls `GET /api/generate-captcha`
4. User enters full name, username, password
5. User solves CAPTCHA
6. System calls `POST /api/validate-captcha`
7. If valid, system calls `POST /api/register`
8. User is redirected to `/user/dashboard`
9. localStorage contains: username, role, loggedIn, userId

**How to Test:**

```typescript
// Check localStorage after registration
console.log(localStorage.getItem("username")); // Should be: john_doe_123
console.log(localStorage.getItem("role")); // Should be: USER
console.log(localStorage.getItem("loggedIn")); // Should be: true
console.log(localStorage.getItem("userId")); // Should be: 1
```

---

### Test 5.2: Complete Login Flow

**What Should Happen:**

1. User navigates to `/auth`
2. User clicks "Login" tab
3. System calls `GET /api/generate-captcha`
4. User enters username and password
5. User solves CAPTCHA
6. System calls `POST /api/validate-captcha`
7. If valid, system calls `POST /api/login`
8. User is redirected based on role:
   - USER → `/user/dashboard`
   - ADMIN → `/admin/admindashboard`

**How to Test:**

```typescript
// After login, check navigation and localStorage
const role = localStorage.getItem("role");
if (role === "ADMIN") {
  // Should be on /admin/admindashboard
}
```

---

### Test 5.3: Profile Edit Flow

**What Should Happen:**

1. User navigates to `/user/profile` or `/admin/profile`
2. System calls `GET /api/usersinfo?username=john_doe_123`
3. Form is populated with profile data
4. User clicks "Edit Profile"
5. User changes fields (e.g., pincode)
6. If pincode changes, system calls `POST /api/postalpincode`
7. City and state are auto-filled
8. User clicks "Save"
9. System calls `PUT /api/usersinfo/{id}`
10. Toast notification shows success

**How to Test:**

```typescript
// In profile component
onPincodeChange() {
  const pincode = this.profile.pincode;
  this.http.post('http://localhost:9090/api/postalpincode', { pincode })
    .subscribe((response: any) => {
      console.log('City:', response.city);  // Should be populated
      console.log('State:', response.state); // Should be populated
    });
}
```

---

### Test 5.4: All Users View (Admin Only)

**What Should Happen:**

1. Admin navigates to `/admin/alluser`
2. System calls `GET /api/admin/users`
3. Table/cards display all users
4. On desktop: Full table with all columns
5. On mobile (<460px): Card view instead

**How to Test:**

```typescript
// In alluser component
loadUsers() {
  this.http.get<any[]>('http://localhost:9090/api/admin/users')
    .subscribe((data) => {
      console.log('Users loaded:', data.length); // Should show count
    });
}
```

---

## 📊 Complete Test Checklist

| Test Case                   | Status | Expected                             | Notes             |
| --------------------------- | ------ | ------------------------------------ | ----------------- |
| Generate CAPTCHA            | ✅     | HTTP 200, captchaId + imageBase64    |                   |
| Validate CAPTCHA (Valid)    | ✅     | HTTP 200, success=true               |                   |
| Validate CAPTCHA (Invalid)  | ✅     | HTTP 200, success=false              |                   |
| Register User               | ✅     | HTTP 200, User + UserProfile created | Check DB          |
| Register Duplicate Username | ✅     | HTTP 200, success=false              |                   |
| Login Valid Credentials     | ✅     | HTTP 200, role + id returned         | Password BCrypt   |
| Login Invalid Credentials   | ✅     | HTTP 200, success=false              |                   |
| Get Profile by Username     | ✅     | HTTP 200, complete profile           |                   |
| Get Non-Existent Profile    | ✅     | HTTP 404                             |                   |
| Update Profile              | ✅     | HTTP 200, all fields updated         | Check DB          |
| Get All Users (Admin)       | ✅     | HTTP 200, array of profiles          |                   |
| Lookup Valid Pincode        | ✅     | HTTP 200, city + state               | External API      |
| Lookup Invalid Pincode      | ✅     | HTTP 404                             |                   |
| Frontend Registration Flow  | ✅     | localStorage populated, redirected   |                   |
| Frontend Login Flow         | ✅     | Role-based navigation                |                   |
| Frontend Profile Edit       | ✅     | Pincode auto-fill works              | External API call |
| Frontend All Users View     | ✅     | Responsive design works              | Mobile + Desktop  |

---

## 🚀 Quick Test Commands

Run all tests using Postman collection or these curl commands:

```bash
#!/bin/bash

echo "=== Test 1: Generate CAPTCHA ==="
curl http://localhost:9090/api/generate-captcha

echo -e "\n=== Test 2: Register User ==="
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","username":"testuser123","password":"test123"}'

echo -e "\n=== Test 3: Login User ==="
curl -X POST http://localhost:9090/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser123","password":"test123","role":"USER"}'

echo -e "\n=== Test 4: Get Profile ==="
curl "http://localhost:9090/api/usersinfo?username=testuser123"

echo -e "\n=== Test 5: Get All Users ==="
curl http://localhost:9090/api/admin/users

echo -e "\n=== Test 6: Lookup Pincode ==="
curl -X POST http://localhost:9090/api/postalpincode \
  -H "Content-Type: application/json" \
  -d '{"pincode":"560001"}'
```

---

## 🔍 Debugging Tips

### Port Issues

```bash
# If localhost:9090 not working, check if backend is running
netstat -ano | findstr 9090  # Windows
lsof -i :9090               # Mac/Linux
```

### Database Issues

```bash
# Connect to PostgreSQL
psql -U postgres -d login

# Check users table
\dt users
SELECT * FROM users;

# Check user_profile table
\dt user_profile
SELECT * FROM user_profile;
```

### CORS Issues

- All endpoints have `@CrossOrigin` enabled
- Frontend can call from `http://localhost:4200`

### Password Encoding

- All passwords are BCrypt encoded (strength: 10)
- Plain text passwords in DB indicate encoding failure

---

## 📝 Notes

- Backend: Spring Boot 3.x on port 9090
- Frontend: Angular 21 on port 4200
- Database: PostgreSQL (login database)
- All API responses use JSON format
- All POST/PUT endpoints require `Content-Type: application/json`

---

**Last Updated:** December 14, 2025
**Status:** All APIs Implemented ✅
