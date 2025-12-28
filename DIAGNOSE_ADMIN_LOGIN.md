# Diagnosing Admin Login Issues

Since the login now uses **email directly with Supabase Auth**, the admin user must exist in **both** places:

1. **Supabase Auth** (Authentication > Users) - for login authentication
2. **Users table** (database) - for application data

## Quick Check

### Step 1: Verify Admin in Supabase Auth
1. Go to Supabase Dashboard > Authentication > Users
2. Search for email: `abajlo15@gmail.com`
3. Check:
   - ✅ User exists
   - ✅ Email is confirmed (or email confirmation is disabled)
   - ✅ Password is set to `admin`

### Step 2: Verify Admin in Users Table
Run this SQL in Supabase SQL Editor:
```sql
SELECT id, email, name, user_type, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com' OR name = 'admin';
```

Expected result:
- Should return one row with:
  - `email`: `abajlo15@gmail.com`
  - `name`: `admin`
  - `user_type`: `admin`

### Step 3: Fix if Missing in Auth
If admin exists in users table but NOT in Supabase Auth:

1. Go to Supabase Dashboard > Authentication > Users > Add User
2. Email: `abajlo15@gmail.com`
3. Password: `admin`
4. **Auto Confirm User: Yes** (IMPORTANT!)
5. Click "Create User"
6. Copy the User ID
7. Update the users table with the correct ID:
```sql
UPDATE users 
SET id = 'PASTE_USER_ID_HERE'
WHERE email = 'abajlo15@gmail.com';
```

### Step 4: Fix if Missing in Users Table
If admin exists in Auth but NOT in users table:

1. Get the User ID from Supabase Dashboard > Authentication > Users
2. Run this SQL (replace `USER_ID` with the actual ID):
```sql
INSERT INTO users (id, email, name, user_type, credits)
VALUES (
  'USER_ID',
  'abajlo15@gmail.com',
  'admin',
  'admin',
  1000
)
ON CONFLICT (id) DO UPDATE 
SET 
  email = 'abajlo15@gmail.com',
  name = 'admin',
  user_type = 'admin';
```

## Common Issues

### Issue 1: "Invalid email or password"
- **Cause**: Admin doesn't exist in Supabase Auth, or password is wrong
- **Fix**: Create user in Supabase Auth (Step 3 above)

### Issue 2: "Email not confirmed"
- **Cause**: Email confirmation is enabled and admin email isn't confirmed
- **Fix**: Either:
  - Disable email confirmation in Supabase Settings > Authentication
  - Or confirm the email manually in Supabase Dashboard

### Issue 3: Login works but can't access admin pages
- **Cause**: Admin exists in Auth but `user_type` is not 'admin' in users table
- **Fix**: Run this SQL:
```sql
UPDATE users 
SET user_type = 'admin' 
WHERE email = 'abajlo15@gmail.com';
```

## Test Login
Try logging in with:
- **Email**: `abajlo15@gmail.com`
- **Password**: `admin`

If it still doesn't work, check the browser console for error messages.

