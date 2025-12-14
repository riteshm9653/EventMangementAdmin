# 🚀 QUICK START GUIDE - ISG Task Management System

**Time to first test:** 5 minutes
**Status:** ✅ All APIs Ready

---

## ⚡ 5-Minute Setup

### Step 1: Start Backend (2 minutes)

```bash
cd e:\ISG Daily work updated\frontend\Task
mvn spring-boot:run
```

**Expected Output:**

```
[main] Started TaskApplication in XX seconds
2025-12-14 ... Tomcat started on port(s): 9090 (http)
```

### Step 2: Start Frontend (2 minutes)

```bash
cd e:\ISG Daily work updated\frontend\frontend
npm install  # First time only
ng serve
```

**Expected Output:**

```
✔ Compiled successfully
** Angular Live Development Server is listening on localhost:4200 **
```

### Step 3: Test in Browser (1 minute)

```
Open: http://localhost:4200
You should see: Login/Register page with CAPTCHA
```

---

## 🧪 Quick Test

### Test 1: Generate CAPTCHA (30 seconds)

```bash
curl http://localhost:9090/api/generate-captcha
```

**Expected:** JSON with `captchaId` and `imageBase64`

### Test 2: Register User (1 minute)

```bash
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "username": "testuser123",
    "password": "test123"
  }'
```

**Expected:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "role": "USER",
  "name": "Test User",
  "username": "testuser123",
  "id": 1
}
```

### Test 3: Get User Profile (30 seconds)

```bash
curl "http://localhost:9090/api/usersinfo?username=testuser123"
```

**Expected:** Complete profile object

### Test 4: Get All Users (30 seconds) ⭐ NEW

```bash
curl http://localhost:9090/api/admin/users
```

**Expected:** Array with all user profiles

---

## 📊 Test All 9 Endpoints in 5 Minutes

```bash
# 1. Generate CAPTCHA
curl http://localhost:9090/api/generate-captcha

# 2. Validate CAPTCHA (use real ID from step 1)
curl -X POST http://localhost:9090/api/validate-captcha \
  -H "Content-Type: application/json" \
  -d '{"username":"test","captchaId":"UUID","captchaText":"ABC123"}'

# 3. Register
curl -X POST http://localhost:9090/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","username":"john123","password":"pass123"}'

# 4. Login
curl -X POST http://localhost:9090/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"john123","password":"pass123","role":"USER"}'

# 5. Get Profile
curl "http://localhost:9090/api/usersinfo?username=john123"

# 6. Update Profile
curl -X PUT http://localhost:9090/api/usersinfo/1 \
  -H "Content-Type: application/json" \
  -d '{
    "userId":1,
    "username":"john123",
    "firstName":"John",
    "lastName":"Doe",
    "pincode":"560001",
    "address1":"123 St",
    "city":"Bangalore",
    "state":"Karnataka",
    "role":"USER",
    "active":true
  }'

# 7. Lookup Pincode
curl -X POST http://localhost:9090/api/postalpincode \
  -H "Content-Type: application/json" \
  -d '{"pincode":"560001"}'

# 8. Get All Users ⭐ NEW
curl http://localhost:9090/api/admin/users

# 9. Create Profile
curl -X POST http://localhost:9090/api/usersinfo \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"username":"john123","firstName":"John","role":"USER"}'
```

---

## 🌐 Frontend Quick Test (3 minutes)

### Step 1: Register (1 minute)

1. Open http://localhost:4200
2. Click "Register" tab
3. Enter: Name, Username, Password
4. Solve CAPTCHA
5. Click Register

**Expected:** Redirect to /user/dashboard

### Step 2: Login (1 minute)

1. Logout
2. Click "Login" tab
3. Enter username & password
4. Solve CAPTCHA
5. Click Login

**Expected:** Redirect to /user/dashboard

### Step 3: Edit Profile (1 minute)

1. Click "Profile" in sidebar
2. Click "Edit Profile"
3. Enter pincode: 560001
4. City/State auto-fills
5. Click Save

**Expected:** Success toast notification

---

## 📱 Test Responsive Design (1 minute)

1. Open http://localhost:4200 in Chrome
2. Press F12 (DevTools)
3. Click Device Toggle (phone icon)
4. Select "iPhone 12"
5. Navigate to /admin/alluser
6. Scroll table left/right to see columns hide

**Expected:** Responsive design works, no horizontal scroll on small screens

---

## 🔍 Verify Database (2 minutes)

### Connect to PostgreSQL

```bash
psql -U postgres -d login
```

### Check Users Table

```sql
SELECT * FROM users;
-- Should show: id, name, username, password (BCrypt), role
```

### Check Profiles Table

```sql
SELECT * FROM user_profile;
-- Should show: id, user_id, username, firstName, lastName, etc.
```

### Quick Check

```sql
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM user_profile;
-- Both counts should match
```

---

## 📚 Documentation Map

**Quick lookup:** QUICK_API_REFERENCE.md
**Detailed info:** API_DOCUMENTATION.md
**Testing guide:** API_TESTING_GUIDE.md
**Full overview:** PROJECT_SUMMARY.md
**Navigation:** DOCUMENTATION_INDEX.md

---

## ✅ Success Indicators

### ✅ Backend Running

- [ ] GET http://localhost:9090/api/generate-captcha returns data
- [ ] All 9 endpoints respond without errors
- [ ] Database has users after registration

### ✅ Frontend Running

- [ ] http://localhost:4200 loads without errors
- [ ] Can register new user
- [ ] Can login and navigate
- [ ] Can edit profile
- [ ] Can view all users (admin)

### ✅ Database Working

- [ ] users table has data
- [ ] user_profile table has data
- [ ] Passwords are BCrypt encoded
- [ ] Names split into first/last names correctly

---

## 🆘 Quick Troubleshooting

### Backend Not Starting

```bash
# Check if port 9090 is in use
netstat -ano | findstr 9090

# Kill the process
taskkill /PID [pid] /F

# Or change port in application.properties
server.port=9091
```

### Frontend Not Starting

```bash
# Clear cache
ng cache clean

# Reinstall dependencies
rm -rf node_modules
npm install

# Try different port
ng serve --port 4201
```

### Database Connection Error

```bash
# Check PostgreSQL is running
# Connect directly:
psql -U postgres

# Create database if needed
CREATE DATABASE login;

# Update application.properties with correct credentials
```

### API Endpoints Not Working

```bash
# Check backend is running
curl http://localhost:9090/api/generate-captcha

# Check for CORS errors in browser console (F12)
# Make sure @CrossOrigin is on all controllers
```

---

## 🎯 Common Tasks

### Register & Login in Frontend

1. http://localhost:4200
2. Register tab → Fill form → Register
3. Should redirect to dashboard

### Edit Profile

1. Go to /user/profile
2. Click "Edit Profile"
3. Enter/change details
4. Pincode: 560001 (auto-fills city/state)
5. Click Save

### View All Users (Admin)

1. Go to /admin/alluser
2. Shows all registered users
3. Responsive: table on desktop, cards on mobile

### Test on Mobile

1. F12 → Device toggle (phone icon)
2. Select device: iPhone 12
3. Navigate to /admin/alluser
4. Should show card layout, not table

---

## 📊 API Summary Table

| #   | Method | Endpoint              | Purpose              |
| --- | ------ | --------------------- | -------------------- |
| 1   | GET    | /api/generate-captcha | Get CAPTCHA          |
| 2   | POST   | /api/validate-captcha | Validate CAPTCHA     |
| 3   | POST   | /api/register         | Register user        |
| 4   | POST   | /api/login            | Login user           |
| 5   | GET    | /api/usersinfo        | Get profile          |
| 6   | POST   | /api/usersinfo        | Create profile       |
| 7   | PUT    | /api/usersinfo/{id}   | Update profile       |
| 8   | POST   | /api/postalpincode    | Lookup pincode       |
| 9   | GET    | /api/admin/users      | Get all users ⭐ NEW |

---

## 💾 Data Storage

### After Registration

```
users table:
  id=1, name="John Doe", username="john123",
  password="$2a$10$...", role="USER"

user_profile table:
  id=1, user_id=1, username="john123",
  first_name="John", last_name="Doe",
  role="USER", active=true
```

### After Login

```
localStorage:
  username: "john123"
  role: "USER"
  loggedIn: "true"
  userId: 1
```

---

## 🔐 Security Verified

✅ Passwords BCrypt encoded
✅ CAPTCHA on every login
✅ Username unique in database
✅ Password never logged
✅ CORS enabled

---

## 📞 Quick Help

**API not responding?**
→ Check backend running on 9090

**Frontend not loading?**
→ Check frontend running on 4200

**Database error?**
→ Check PostgreSQL running, login database exists

**See errors in console?**
→ Press F12 in browser, check Console tab

---

## 🎉 Ready to Go!

1. ✅ Start backend: `mvn spring-boot:run`
2. ✅ Start frontend: `ng serve`
3. ✅ Open browser: http://localhost:4200
4. ✅ Test register/login
5. ✅ Check database
6. ✅ Review documentation

---

**Everything is ready. Let's test! 🚀**

---

**More Info:**

- Detailed Testing: [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)
- API Reference: [QUICK_API_REFERENCE.md](QUICK_API_REFERENCE.md)
- Full Docs: [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)
