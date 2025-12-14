## Troubleshooting: Inactive User Login Issue

### Steps to Fix:

#### 1. **Database Migration** (Most Important)
Run this SQL in your database to add the `active` column:

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE NOT NULL;
```

Then make kartik@123 inactive:
```sql
UPDATE users SET active = FALSE WHERE username = 'kartik@123';
```

#### 2. **Verify the Change**
```sql
SELECT id, username, active, role FROM users WHERE username = 'kartik@123';
```

You should see `active = 0` or `active = FALSE`

#### 3. **Rebuild Backend**
- Clean Maven build: `mvn clean install`
- Run TaskApplication

#### 4. **Check Console Output**
When you try to login with kartik@123, you should see logs:
```
Login attempt for username: kartik@123
User found: kartik@123, Active: false, Role: USER
User kartik@123 is inactive. Rejecting login.
```

#### 5. **Expected Frontend Behavior**
- Login will show error toast: "Your account is inactive. Please contact the administrator to activate your account."
- Will NOT navigate to dashboard
- User stays on login page

### If Still Not Working:

**Check:**
1. Is the column actually in the database? 
   - Run: `DESCRIBE users;` (MySQL) or `\d users;` (PostgreSQL)
   
2. Is the data correct?
   - Run: `SELECT username, active FROM users;`

3. Are you restarting the backend after database changes?
   - Stop the app
   - Delete `target/` folder
   - Run `mvn clean install`
   - Start app again

4. Check backend console for the debug logs above

