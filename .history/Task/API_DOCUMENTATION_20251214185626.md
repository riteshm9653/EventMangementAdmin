# ISG Task Management System - API Documentation

## 📋 Table of Contents

1. [Authentication APIs](#authentication-apis)
2. [User Profile APIs](#user-profile-apis)
3. [Admin APIs](#admin-apis)
4. [External APIs](#external-apis)
5. [Database Schema](#database-schema)
6. [Error Handling](#error-handling)

---

## 🔐 Authentication APIs

### 1️⃣ Generate CAPTCHA

**Endpoint:** `GET /api/generate-captcha`

**Base URL:** `http://localhost:9090`

**Description:** Generates a CAPTCHA image and returns its ID for validation.

**Request:**

```bash
GET http://localhost:9090/api/generate-captcha
```

**Response (200 OK):**

```json
{
  "captchaId": "550e8400-e29b-41d4-a716-446655440000",
  "imageBase64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
}
```

**Example (JavaScript/Angular):**

```typescript
this.http
  .get("http://localhost:9090/api/generate-captcha")
  .subscribe((response: any) => {
    console.log("CAPTCHA ID:", response.captchaId);
    console.log("CAPTCHA Image:", response.imageBase64);
  });
```

---

### 2️⃣ Validate CAPTCHA

**Endpoint:** `POST /api/validate-captcha`

**Base URL:** `http://localhost:9090`

**Description:** Validates the CAPTCHA code entered by the user.

**Request Body:**

```json
{
  "username": "john_doe",
  "captchaId": "550e8400-e29b-41d4-a716-446655440000",
  "captchaText": "ABC123"
}
```

**Request:**

```bash
curl -X POST http://localhost:9090/api/validate-captcha \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "captchaId": "550e8400-e29b-41d4-a716-446655440000",
    "captchaText": "ABC123"
  }'
```

**Response (200 OK - Valid CAPTCHA):**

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

**Response (200 OK - Invalid CAPTCHA):**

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

**Example (Angular):**

```typescript
const validateRequest = {
  username: "john_doe",
  captchaId: this.captchaId,
  captchaText: this.captchaInput,
};

this.http
  .post("http://localhost:9090/api/validate-captcha", validateRequest)
  .subscribe((response: any) => {
    if (response.success) {
      console.log("CAPTCHA validation successful");
    } else {
      console.log("Invalid CAPTCHA");
    }
  });
```

---

### 3️⃣ Register User

**Endpoint:** `POST /api/register`

**Base URL:** `http://localhost:9090`

**Description:** Creates a new user account with automatic user profile generation.

**Features:**

- Password is BCrypt encoded
- User role automatically set to "USER"
- UserProfile created automatically with role="USER", active=true
- Full name is split into firstName and lastName

**Request Body:**

```json
{
  "name": "John Doe",
  "username": "john_doe",
  "password": "securePassword123"
}
```

**Request:**

```bash
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "username": "john_doe",
    "password": "securePassword123"
  }'
```

**Response (200 OK - Success):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "role": "USER",
  "name": "John Doe",
  "username": "john_doe",
  "id": 1
}
```

**Response (200 OK - Failed):**

```json
{
  "success": false,
  "message": "Registration failed: Username already exists",
  "role": null,
  "name": null,
  "username": null,
  "id": null
}
```

**Database Impact:**

```sql
-- users table
INSERT INTO users (name, username, password, role)
VALUES ('John Doe', 'john_doe', '$2a$10$...bcrypt_encoded...', 'USER');

-- user_profile table (automatic)
INSERT INTO user_profile (user_id, username, first_name, last_name, role, active)
VALUES (1, 'john_doe', 'John', 'Doe', 'USER', true);
```

**Example (Angular):**

```typescript
const registerData = {
  name: "John Doe",
  username: "john_doe",
  password: "securePassword123",
};

this.http
  .post("http://localhost:9090/api/register", registerData)
  .subscribe((response: any) => {
    if (response.success) {
      console.log("User registered successfully");
      console.log("User ID:", response.id);
      console.log("Role:", response.role);
    } else {
      console.error("Registration failed:", response.message);
    }
  });
```

---

### 4️⃣ User Login

**Endpoint:** `POST /api/login`

**Base URL:** `http://localhost:9090`

**Description:** Authenticates user and returns login response with user details and role.

**Request Body:**

```json
{
  "username": "john_doe",
  "password": "securePassword123",
  "role": "USER"
}
```

**Request:**

```bash
curl -X POST http://localhost:9090/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "securePassword123",
    "role": "USER"
  }'
```

**Response (200 OK - Success):**

```json
{
  "success": true,
  "message": "Login Successful",
  "role": "USER",
  "name": "John Doe",
  "username": "john_doe",
  "id": 1
}
```

**Response (200 OK - Failed):**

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

**Example (Angular):**

```typescript
const loginData = {
  username: "john_doe",
  password: "securePassword123",
  role: "USER",
};

this.http
  .post("http://localhost:9090/api/login", loginData)
  .subscribe((response: any) => {
    if (response.success) {
      // Store in localStorage
      localStorage.setItem("username", response.username);
      localStorage.setItem("role", response.role);
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("userId", response.id);

      // Navigate based on role
      if (response.role === "ADMIN") {
        this.router.navigate(["/admin/admindashboard"]);
      } else {
        this.router.navigate(["/user/dashboard"]);
      }
    } else {
      this.toastr.error(response.message);
    }
  });
```

---

## 👤 User Profile APIs

### 5️⃣ Get User Profile

**Endpoint:** `GET /api/usersinfo`

**Base URL:** `http://localhost:9090`

**Description:** Retrieves user profile information by username.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|--------|----------|------------------|
| username | string | Yes | Username to search |

**Request:**

```bash
curl -X GET "http://localhost:9090/api/usersinfo?username=john_doe"
```

**Response (200 OK - Found):**

```json
{
  "id": 1,
  "userId": 1,
  "username": "john_doe",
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

**Response (404 Not Found):**

```json
{
  "message": "Profile not found"
}
```

**Example (Angular):**

```typescript
const username = localStorage.getItem("username");

this.http
  .get(`http://localhost:9090/api/usersinfo?username=${username}`)
  .subscribe((response: any) => {
    if (response) {
      this.profile = response;
      console.log("Profile loaded:", this.profile);
    }
  });
```

---

### 6️⃣ Create User Profile

**Endpoint:** `POST /api/usersinfo`

**Base URL:** `http://localhost:9090`

**Description:** Creates a new user profile (usually called during registration internally).

**Request Body:**

```json
{
  "userId": 1,
  "username": "john_doe",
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

**Request:**

```bash
curl -X POST http://localhost:9090/api/usersinfo \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "username": "john_doe",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER",
    "active": true
  }'
```

**Response (200 OK):**

```json
{
  "id": 1,
  "userId": 1,
  "username": "john_doe",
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

---

### 7️⃣ Update User Profile

**Endpoint:** `PUT /api/usersinfo/{id}`

**Base URL:** `http://localhost:9090`

**Description:** Updates an existing user profile by ID.

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|--------|----------|-----------------|
| id | number | Yes | Profile ID to update |

**Request Body:**

```json
{
  "userId": 1,
  "username": "john_doe",
  "firstName": "John",
  "lastName": "Doe",
  "dob": "1990-01-15",
  "pincode": "560001",
  "address1": "456 New Street",
  "address2": "Suite 200",
  "city": "Bangalore",
  "state": "Karnataka",
  "role": "USER",
  "active": true
}
```

**Request:**

```bash
curl -X PUT http://localhost:9090/api/usersinfo/1 \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "username": "john_doe",
    "firstName": "John",
    "lastName": "Doe",
    "dob": "1990-01-15",
    "pincode": "560001",
    "address1": "456 New Street",
    "address2": "Suite 200",
    "city": "Bangalore",
    "state": "Karnataka",
    "role": "USER",
    "active": true
  }'
```

**Response (200 OK):**

```json
{
  "id": 1,
  "userId": 1,
  "username": "john_doe",
  "firstName": "John",
  "lastName": "Doe",
  "dob": "1990-01-15",
  "pincode": "560001",
  "address1": "456 New Street",
  "address2": "Suite 200",
  "city": "Bangalore",
  "state": "Karnataka",
  "role": "USER",
  "active": true
}
```

**Example (Angular):**

```typescript
const profileId = this.profile.id;
const updatedProfile = {
  userId: this.profile.userId,
  username: this.profile.username,
  firstName: this.profile.first_name,
  lastName: this.profile.last_name,
  dob: this.profile.dob,
  pincode: this.profile.pincode,
  address1: this.profile.address1,
  address2: this.profile.address2,
  city: this.profile.city,
  state: this.profile.state,
  role: this.profile.role,
  active: this.profile.active,
};

this.http
  .put(`http://localhost:9090/api/usersinfo/${profileId}`, updatedProfile)
  .subscribe((response: any) => {
    this.toastr.success("Profile updated successfully");
  });
```

---

## 👥 Admin APIs

### 8️⃣ Get All Users

**Endpoint:** `GET /api/admin/users`

**Base URL:** `http://localhost:9090`

**Description:** Retrieves list of all registered users (including user profile data).

**Request:**

```bash
curl -X GET "http://localhost:9090/api/admin/users"
```

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "user_id": 1,
    "username": "john_doe",
    "first_name": "John",
    "last_name": "Doe",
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
    "user_id": 2,
    "username": "jane_smith",
    "first_name": "Jane",
    "last_name": "Smith",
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

**Example (Angular):**

```typescript
this.http
  .get("http://localhost:9090/api/admin/users")
  .subscribe((response: any) => {
    this.users = response;
    console.log("All users loaded:", this.users);
  });
```

---

## 🌐 External APIs

### 9️⃣ Postal Pincode Lookup (via Backend Proxy)

**Endpoint:** `POST /api/postalpincode`

**Base URL:** `http://localhost:9090`

**External API:** `https://api.postalpincode.in/pincode/{pincode}`

**Description:** Fetches city and state information from a pincode number.

**Request Body:**

```json
{
  "pincode": "560001"
}
```

**Request:**

```bash
curl -X POST http://localhost:9090/api/postalpincode \
  -H "Content-Type: application/json" \
  -d '{
    "pincode": "560001"
  }'
```

**Response (200 OK - Valid):**

```json
{
  "city": "Bangalore",
  "state": "Karnataka"
}
```

**Response (404 Not Found - Invalid):**

```json
{
  "message": "Invalid pincode or data not found"
}
```

**Example (Angular):**

```typescript
const pincodeRequest = {
  pincode: "560001",
};

this.http
  .post("http://localhost:9090/api/postalpincode", pincodeRequest)
  .subscribe((response: any) => {
    this.profile.city = response.city;
    this.profile.state = response.state;
  });
```

---

## 📊 Database Schema

### users Table

```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50)
);
```

### user_profile Table

```sql
CREATE TABLE user_profile (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    username VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    dob DATE,
    pincode VARCHAR(6),
    address1 VARCHAR(255),
    address2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    role VARCHAR(50),
    active BOOLEAN DEFAULT TRUE
);
```

---

## ⚠️ Error Handling

### Common Error Responses

**400 Bad Request:**

```json
{
  "success": false,
  "message": "Invalid request body"
}
```

**404 Not Found:**

```json
{
  "message": "Profile not found"
}
```

**500 Internal Server Error:**

```json
{
  "success": false,
  "message": "Failed to [operation]: [error details]"
}
```

---

## 🔑 Local Storage Keys

After successful login, the frontend stores:

```javascript
localStorage.setItem("username", response.username);
localStorage.setItem("role", response.role); // 'USER' or 'ADMIN'
localStorage.setItem("loggedIn", "true");
localStorage.setItem("userId", response.id);
```

---

## 📝 Complete Authentication Flow

```
1. User visits /auth (AuthComponent)
   ↓
2. Click "Generate CAPTCHA" → GET /api/generate-captcha
   ↓
3. System shows CAPTCHA image & input field
   ↓
4. User enters CAPTCHA code → POST /api/validate-captcha
   ↓
5a. If CAPTCHA valid:
    - For REGISTER: User fills form → POST /api/register
    - For LOGIN: User fills form → POST /api/login
   ↓
5b. If success:
    - Store credentials in localStorage
    - Navigate to /user/dashboard (USER) or /admin/admindashboard (ADMIN)
   ↓
6. User can access profile via GET /api/usersinfo?username=...
   ↓
7. User can edit profile via PUT /api/usersinfo/{id}
   ↓
8. Admin can view all users via GET /api/admin/users
```

---

## 🔐 Security Notes

- All passwords are BCrypt encoded (strength: 10)
- CSRF protection: Disabled (for simplicity, enable in production)
- All endpoints have @CrossOrigin enabled
- Username must be unique
- Role validation happens at login
- User profiles created automatically at registration

---

## 🧪 Testing Checklist

- [ ] CAPTCHA generation works
- [ ] CAPTCHA validation works
- [ ] User registration creates both User and UserProfile
- [ ] User login returns correct role and ID
- [ ] Profile retrieval works by username
- [ ] Profile update persists all changes
- [ ] Admin can view all users
- [ ] Pincode lookup returns correct city/state
- [ ] Role-based navigation works (USER vs ADMIN)
- [ ] logout clears localStorage properly

---

**Last Updated:** December 14, 2025
**API Base URL:** `http://localhost:9090`
**Backend Server Port:** 9090
**Frontend Port:** 4200
**Database:** PostgreSQL (login database)
