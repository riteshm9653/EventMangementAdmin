# 🔗 API Endpoints Quick Reference

## Base URL

```
http://localhost:9090
```

---

## Authentication Endpoints

### 1. Generate CAPTCHA

```
GET /api/generate-captcha
```

**Returns:** CAPTCHA image & ID for validation

---

### 2. Validate CAPTCHA

```
POST /api/validate-captcha
```

**Input:**

```json
{
  "username": "john_doe",
  "captchaId": "uuid-here",
  "captchaText": "ABC123"
}
```

---

### 3. Register User

```
POST /api/register
```

**Input:**

```json
{
  "name": "John Doe",
  "username": "john_doe",
  "password": "password123"
}
```

**Returns:** User ID + Role (USER/ADMIN)
**Side Effect:** Automatically creates UserProfile

---

### 4. Login User

```
POST /api/login
```

**Input:**

```json
{
  "username": "john_doe",
  "password": "password123",
  "role": "USER"
}
```

**Returns:** User info + Role + ID

---

## User Profile Endpoints

### 5. Get Profile by Username

```
GET /api/usersinfo?username=john_doe
```

**Returns:** Complete user profile data

---

### 6. Create Profile

```
POST /api/usersinfo
```

**Input:** UserProfile object
_(Usually called automatically during registration)_

---

### 7. Update Profile

```
PUT /api/usersinfo/{id}
```

**Input:** Updated UserProfile object
**Example:** `PUT /api/usersinfo/1`

---

## Admin Endpoints

### 8. Get All Users

```
GET /api/admin/users
```

**Returns:** Array of all UserProfile objects

---

## External APIs

### 9. Lookup Pincode (City/State)

```
POST /api/postalpincode
```

**Input:**

```json
{
  "pincode": "560001"
}
```

**Returns:**

```json
{
  "city": "Bangalore",
  "state": "Karnataka"
}
```

---

## Quick Examples

### Register & Login Flow

```bash
# 1. Generate CAPTCHA
curl http://localhost:9090/api/generate-captcha

# 2. Validate CAPTCHA (use code from image)
curl -X POST http://localhost:9090/api/validate-captcha \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "captchaId": "UUID-FROM-STEP-1",
    "captchaText": "CAPTCHA-CODE"
  }'

# 3. Register
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "username": "john_doe",
    "password": "password123"
  }'

# 4. Login
curl -X POST http://localhost:9090/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "password123",
    "role": "USER"
  }'
```

### Profile Management Flow

```bash
# 1. Get Profile
curl "http://localhost:9090/api/usersinfo?username=john_doe"

# 2. Update Profile
curl -X PUT http://localhost:9090/api/usersinfo/1 \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "username": "john_doe",
    "firstName": "John",
    "lastName": "Doe",
    "pincode": "560001",
    "address1": "123 Main St",
    "city": "Bangalore",
    "state": "Karnataka",
    "role": "USER",
    "active": true
  }'

# 3. Lookup Pincode
curl -X POST http://localhost:9090/api/postalpincode \
  -H "Content-Type: application/json" \
  -d '{"pincode": "560001"}'
```

### Admin Flow

```bash
# Get All Users
curl http://localhost:9090/api/admin/users
```

---

## Response Status Codes

- **200 OK** - Request successful
- **404 Not Found** - Resource not found (profile not found, invalid pincode)
- **500 Internal Server Error** - Server error

---

## Common Error Messages

- `"Invalid username or password"` - Login failed
- `"Invalid Captcha"` - CAPTCHA validation failed
- `"Registration failed: [details]"` - Registration error
- `"Profile not found"` - Username profile doesn't exist
- `"Invalid pincode or data not found"` - Invalid pincode

---

## LocalStorage Keys (After Login)

```javascript
localStorage.getItem("username"); // Username
localStorage.getItem("role"); // USER or ADMIN
localStorage.getItem("loggedIn"); // true
localStorage.getItem("userId"); // User ID from database
```

---

## Key Features

✅ Password BCrypt encoded
✅ CAPTCHA validation for security
✅ Automatic UserProfile creation on registration
✅ Role-based navigation (USER vs ADMIN)
✅ Pincode auto-lookup from external API
✅ Responsive design for mobile/tablet
✅ Cross-origin requests enabled

---

**Updated:** December 14, 2025
