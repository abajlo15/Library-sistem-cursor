# Admin User Setup Guide

This guide ensures the admin user is properly linked to `abajlo15@gmail.com` in both Supabase Auth and the users table.

## Admin Credentials

- **Email**: `abajlo15@gmail.com`
- **Password**: `admin`
- **Username** (stored in database): `admin`
- **User Type**: `admin`

## Setup Methods

### Method 1: Via Supabase Dashboard (Recommended)

1. **Create Auth User**:
   - Go to Supabase Dashboard → **Authentication** → **Users**
   - Click **"Add User"**
   - Email: `abajlo15@gmail.com`
   - Password: `admin`
   - **Auto Confirm User: Yes** (IMPORTANT!)
   - Click **"Create User"**
   - **Copy the User ID** (you'll need it for the next step)

2. **Create User Record in users Table**:
   - Go to Supabase Dashboard → **SQL Editor**
   - Open `setup-admin-user.sql`
   - Replace `'YOUR_USER_ID_HERE'` with the User ID you copied
   - Run the SQL query

3. **Verify Setup**:
   - Run the verification query in `setup-admin-user.sql`
   - Check that all fields are correct:
     - `email`: `abajlo15@gmail.com`
     - `name`: `admin`
     - `user_type`: `admin`
     - `fullname`: `Admin`

### Method 2: Via API Endpoint

1. **Create Auth User First** (same as Method 1, Step 1)

2. **Initialize via API**:
   ```bash
   curl -X POST http://localhost:3000/api/init-admin
   ```
   
   Or visit: `http://localhost:3000/api/init-admin` (POST request)

3. **Verify Setup** (same as Method 1, Step 3)

### Method 3: Manual SQL Setup

If the admin user already exists in Supabase Auth:

1. **Get User ID**:
   - Go to Supabase Dashboard → **Authentication** → **Users**
   - Find user with email: `abajlo15@gmail.com`
   - Copy the User ID

2. **Run SQL**:
   - Open `setup-admin-user.sql` in Supabase SQL Editor
   - Replace `'YOUR_USER_ID_HERE'` with the User ID
   - Execute the query

## Database Schema

The admin user should have these fields in the `users` table:

| Column | Value | Description |
|--------|-------|-------------|
| `id` | User ID from auth.users | Links to Supabase Auth |
| `fullname` | `Admin` | Full name |
| `email` | `abajlo15@gmail.com` | Email address |
| `name` | `admin` | Username (for reference) |
| `password` | `admin` | Password (stored in plain text) |
| `user_type` | `admin` | User role |
| `credits` | `1000` | Initial credits |

## Login

Users can log in with:
- **Email**: `abajlo15@gmail.com`
- **Password**: `admin`

The login system uses email-based authentication, so the username field (`name` column) is for reference only.

## Troubleshooting

### Admin Cannot Login

1. **Check Auth User**:
   - Verify user exists in Supabase Auth
   - Check email is confirmed (`email_confirmed_at` is not null)
   - Verify password is correct

2. **Check users Table**:
   - Run: `SELECT * FROM users WHERE email = 'abajlo15@gmail.com';`
   - Verify `user_type` is `'admin'`
   - Verify `email` matches exactly

3. **Fix Missing User Record**:
   - Use `fix-admin-login.sql` to create/update the user record
   - Make sure to use the correct User ID from auth.users

### User Type Not Admin

If the user exists but `user_type` is not `'admin'`:

```sql
UPDATE users 
SET user_type = 'admin'
WHERE email = 'abajlo15@gmail.com';
```

### Email Not Confirmed

If email confirmation is required but not confirmed:

1. Go to Supabase Dashboard → **Authentication** → **Users**
2. Find the user
3. Click **"Send confirmation email"** or manually confirm the user

## Verification Queries

Run these queries to verify the admin user is set up correctly:

```sql
-- Check users table
SELECT id, fullname, email, name, user_type, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Check auth user (if you have access)
SELECT id, email, email_confirmed_at 
FROM auth.users 
WHERE email = 'abajlo15@gmail.com';

-- Verify the link between auth and users table
SELECT 
  u.id,
  u.fullname,
  u.email,
  u.name,
  u.user_type,
  au.email as auth_email,
  au.email_confirmed_at
FROM users u
JOIN auth.users au ON u.id = au.id
WHERE u.email = 'abajlo15@gmail.com';
```

## Important Notes

- The admin user must exist in **both** Supabase Auth and the `users` table
- The `id` in the `users` table must match the `id` in `auth.users`
- Email confirmation must be completed (or disabled) for the admin to log in
- The password is stored in plain text in the `users` table (for reference), but authentication uses Supabase Auth's secure password storage

