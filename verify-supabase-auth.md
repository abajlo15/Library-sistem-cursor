# Verify Supabase Auth Setup for Admin

If you're getting "Invalid email or password" error, follow these steps:

## Step 1: Verify Admin User in Supabase Auth

1. **Go to Supabase Dashboard**
   - Navigate to: **Authentication** → **Users**
   - Look for user with email: `abajlo15@gmail.com`

2. **Check if user exists:**
   - ✅ **User exists**: Continue to Step 2
   - ❌ **User doesn't exist**: Go to Step 1a

### Step 1a: Create Admin User in Supabase Auth

1. Click **"Add User"** button
2. Fill in:
   - **Email**: `abajlo15@gmail.com`
   - **Password**: `admin`
   - **Auto Confirm User**: ✅ **YES** (IMPORTANT!)
   - **Send Magic Link**: ❌ No
3. Click **"Create User"**
4. **Copy the User ID** (you'll need it for Step 3)

## Step 2: Verify Email Confirmation

1. In the user list, click on `abajlo15@gmail.com`
2. Check the **"Email Confirmed"** field:
   - ✅ **Confirmed**: Continue to Step 3
   - ❌ **Not Confirmed**: 
     - Click **"Send confirmation email"** OR
     - Manually confirm by clicking **"Confirm Email"** button OR
     - Disable email confirmation in Settings (see Step 2a)

### Step 2a: Disable Email Confirmation (Recommended for Admin)

1. Go to **Authentication** → **Settings**
2. Find **"Enable email confirmations"**
3. **Toggle it OFF** (for development/testing)
4. **Save** the settings

## Step 3: Verify Password

1. In the user details, check if password is set
2. If password is wrong or you want to reset it:
   - Click **"Reset Password"** or **"Update Password"**
   - Set password to: `admin`
   - Save

## Step 4: Create User Record in Database

After creating the auth user, you need to create the user record in the `users` table:

1. **Get the User ID** from Step 1a (or from the user details page)
2. **Go to SQL Editor** in Supabase
3. **Run this SQL** (replace `YOUR_USER_ID_HERE` with the actual User ID):

```sql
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
  user_type = 'admin',
  credits = COALESCE(users.credits, 1000);
```

4. **Verify it worked**:

```sql
SELECT id, email, name, user_type 
FROM users 
WHERE email = 'abajlo15@gmail.com';
```

Expected result:
- `email`: `abajlo15@gmail.com`
- `name`: `admin`
- `user_type`: `admin`

## Step 5: Test Login

1. **Clear browser cache/cookies** (or use incognito mode)
2. Go to login page
3. Enter:
   - **Email**: `abajlo15@gmail.com`
   - **Password**: `admin`
4. Click **"Sign in"**

## Common Issues

### Issue 1: "User not found"
**Solution**: Create the user in Supabase Auth (Step 1a)

### Issue 2: "Email not confirmed"
**Solution**: 
- Confirm the email in Supabase Auth, OR
- Disable email confirmation in Settings (Step 2a)

### Issue 3: "Invalid credentials"
**Solution**: 
- Verify password is exactly `admin` (case-sensitive)
- Reset password in Supabase Auth if needed

### Issue 4: User exists in Auth but not in users table
**Solution**: Run the SQL from Step 4

## Quick Checklist

Before trying to log in, verify:

- [ ] User exists in Supabase Auth (Authentication > Users)
- [ ] Email is `abajlo15@gmail.com` (exact, case-insensitive)
- [ ] Password is `admin` (exact, case-sensitive)
- [ ] Email is confirmed OR email confirmation is disabled
- [ ] User record exists in `users` table with `user_type = 'admin'`
- [ ] The `id` in `users` table matches the `id` in `auth.users`

## Still Not Working?

1. Check browser console for detailed error messages
2. Verify environment variables are set correctly:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Try logging in with a different browser/incognito mode
4. Check Supabase project logs for authentication errors

