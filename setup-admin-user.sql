-- Setup Admin User - Link abajlo15@gmail.com to Admin Account
-- Run this in your Supabase SQL Editor
-- 
-- IMPORTANT: First create the auth user in Supabase Dashboard:
-- 1. Go to Authentication > Users > Add User
-- 2. Email: abajlo15@gmail.com
-- 3. Password: admin
-- 4. Auto Confirm User: Yes (IMPORTANT!)
-- 5. Click "Create User"
-- 6. Copy the User ID
-- 7. Replace 'YOUR_USER_ID_HERE' below with the copied User ID

-- Step 1: Get the User ID from auth.users
-- Run this query to find the user ID (if you have access):
-- SELECT id, email, email_confirmed_at FROM auth.users WHERE email = 'abajlo15@gmail.com';

-- Step 2: Insert or Update Admin User in users table
-- Replace 'YOUR_USER_ID_HERE' with the actual User ID from auth.users
INSERT INTO users (id, fullname, email, name, password, user_type, credits)
VALUES (
  'YOUR_USER_ID_HERE',  -- Replace with User ID from auth.users
  'Admin',              -- Full name
  'abajlo15@gmail.com', -- Email (stored in 'email' column)
  'admin',              -- Username (stored in 'name' column) 
  'admin',              -- Password (stored in 'password' column)
  'admin',              -- User type
  1000                   -- Initial credits
)
ON CONFLICT (id) DO UPDATE 
SET 
  fullname = EXCLUDED.fullname,
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  password = EXCLUDED.password,
  user_type = EXCLUDED.user_type,
  credits = COALESCE(users.credits, EXCLUDED.credits);

-- Step 3: Verify the admin user is correctly set up
SELECT 
  id,
  fullname,
  email,
  name,
  user_type,
  credits
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Expected Result:
-- - id: Should match the User ID from auth.users
-- - fullname: 'Admin'
-- - email: 'abajlo15@gmail.com'
-- - name: 'admin'
-- - user_type: 'admin'
-- - credits: 1000

-- Step 4: If the user exists but fields are incorrect, update them:
-- UPDATE users 
-- SET 
--   fullname = 'Admin',
--   email = 'abajlo15@gmail.com',
--   name = 'admin',
--   password = 'admin',
--   user_type = 'admin'
-- WHERE email = 'abajlo15@gmail.com';

-- Login Credentials:
-- Email: abajlo15@gmail.com
-- Password: admin
-- Username (for reference): admin

