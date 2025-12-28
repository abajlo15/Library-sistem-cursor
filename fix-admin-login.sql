-- Fix Admin Login Issues - Ensure Admin is Linked to abajlo15@gmail.com
-- Run these queries in your Supabase SQL Editor

-- Step 1: Check if admin user exists in users table
SELECT id, email, name, fullname, user_type, credits 
FROM users 
WHERE name = 'admin' OR email = 'abajlo15@gmail.com';

-- Step 2: Get the User ID from Supabase Auth
-- Go to Supabase Dashboard > Authentication > Users
-- Find user with email: abajlo15@gmail.com
-- Copy the User ID, then use it in Step 3
-- Or run this query (if you have access to auth schema):
-- SELECT id, email FROM auth.users WHERE email = 'abajlo15@gmail.com';

-- Step 3: Insert or Update the admin user in users table
-- Replace 'YOUR_USER_ID_HERE' with the actual User ID from Step 2
INSERT INTO users (id, fullname, email, name, password, user_type, credits)
VALUES (
  'YOUR_USER_ID_HERE',  -- Replace with User ID from auth.users
  'Admin',              -- Full name
  'abajlo15@gmail.com', -- Email (stored in 'email' column)
  'admin',              -- Username (stored in 'name' column)
  'admin',              -- Password (stored in 'password' column)
  'admin',              -- User type
  1000                   -- Credits
)
ON CONFLICT (id) DO UPDATE 
SET 
  fullname = 'Admin',
  email = 'abajlo15@gmail.com',
  name = 'admin',
  password = 'admin',
  user_type = 'admin',
  credits = COALESCE(users.credits, 1000);

-- Step 4: Verify the admin user is set up correctly
SELECT id, fullname, email, name, user_type, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com' OR name = 'admin';

-- Step 5: If admin user exists but is missing fields, update it:
-- UPDATE users 
-- SET 
--   fullname = 'Admin',
--   email = 'abajlo15@gmail.com',
--   name = 'admin',
--   password = 'admin',
--   user_type = 'admin'
-- WHERE email = 'abajlo15@gmail.com';

