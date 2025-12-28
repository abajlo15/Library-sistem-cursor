# Troubleshooting "Invalid Email or Password" Error

If you're getting "Invalid email or password" when trying to log in as admin, follow these steps:

## Step 1: Verify Admin User in Supabase Auth

1. Go to **Supabase Dashboard** → **Authentication** → **Users**
2. Search for email: `abajlo15@gmail.com`
3. Check:
   - ✅ User exists
   - ✅ Email is confirmed (or email confirmation is disabled)
   - ✅ Password is set to `admin`

**If user doesn't exist:**
- Click **"Add User"**
- Email: `abajlo15@gmail.com`
- Password: `admin`
- **Auto Confirm User: Yes** (IMPORTANT!)
- Click **"Create User"**

**If email is not confirmed:**
- Click on the user
- Click **"Send confirmation email"** or manually confirm
- Or disable email confirmation in Settings

**If password is wrong:**
- Click on the user
- Click **"Reset Password"** or **"Update Password"**
- Set password to: `admin`

## Step 2: Verify Admin User in Database

Run this SQL in Supabase SQL Editor:

```sql
-- Check if admin exists in users table
SELECT id, email, name, user_type, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com';
```

**Expected result:**
- Should return one row with:
  - `email`: `abajlo15@gmail.com`
  - `name`: `admin`
  - `user_type`: `admin`

**If user doesn't exist in users table:**

1. Get the User ID from Supabase Auth (Step 1)
2. Run this SQL (replace `YOUR_USER_ID_HERE`):

```sql
INSERT INTO users (id, fullname, email, name, password, user_type, credits)
VALUES (
  'YOUR_USER_ID_HERE',
  'Admin',
  'abajlo15@gmail.com',
  'admin',
  'admin',
  'admin',
  1000
)
ON CONFLICT (id) DO UPDATE 
SET 
  fullname = 'Admin',
  email = 'abajlo15@gmail.com',
  name = 'admin',
  password = 'admin',
  user_type = 'admin';
```

## Step 3: Check Email Confirmation Settings

1. Go to **Supabase Dashboard** → **Authentication** → **Settings**
2. Check **"Enable email confirmations"**
3. **For admin user**: Either:
   - Disable email confirmation (recommended for admin)
   - OR make sure admin email is confirmed

## Step 4: Verify Login Credentials

Make sure you're entering:
- **Email**: `abajlo15@gmail.com` (exact, case-insensitive)
- **Password**: `admin` (exact, case-sensitive)

## Step 5: Test Login Again

After completing the above steps:
1. Clear your browser cache/cookies
2. Try logging in again
3. If still failing, check browser console for error messages

## Common Issues

### Issue 1: "Email not confirmed"
**Solution**: Confirm the email in Supabase Auth or disable email confirmation

### Issue 2: "User not found"
**Solution**: Create the user in Supabase Auth (Step 1)

### Issue 3: "Invalid credentials"
**Solution**: 
- Verify password is exactly `admin`
- Reset password in Supabase Auth if needed
- Make sure email is exactly `abajlo15@gmail.com`

### Issue 4: User exists in Auth but not in users table
**Solution**: Run the SQL from Step 2 to create the user record

## Quick Fix Script

Run this complete setup in Supabase SQL Editor (after creating auth user):

```sql
-- Get User ID from auth.users (replace with actual ID)
-- SELECT id FROM auth.users WHERE email = 'abajlo15@gmail.com';

-- Insert/Update admin user
INSERT INTO users (id, fullname, email, name, password, user_type, credits)
VALUES (
  'YOUR_USER_ID_HERE',  -- Replace with User ID from auth.users
  'Admin',
  'abajlo15@gmail.com',
  'admin',
  'admin',
  'admin',
  1000
)
ON CONFLICT (id) DO UPDATE 
SET 
  fullname = 'Admin',
  email = 'abajlo15@gmail.com',
  name = 'admin',
  password = 'admin',
  user_type = 'admin';

-- Verify
SELECT id, email, name, user_type FROM users WHERE email = 'abajlo15@gmail.com';
```

## Still Having Issues?

1. Check browser console for detailed error messages
2. Verify environment variables are set correctly
3. Make sure Supabase project URL and keys are correct
4. Try logging in with a different browser/incognito mode

