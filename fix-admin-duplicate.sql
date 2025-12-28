-- Fix duplicate admin user issue
-- Run this in your Supabase SQL Editor

-- Step 1: Check for duplicate admin users
SELECT id, email, name, user_type 
FROM users 
WHERE name = 'admin' OR email = 'abajlo15@gmail.com';

-- Step 2: Get the correct User ID from Supabase Auth
-- Go to: Supabase Dashboard > Authentication > Users
-- Find: abajlo15@gmail.com
-- Copy the User ID (UUID format)

-- Step 3: Delete duplicate admin records (keep only the one with correct ID)
-- Replace 'YOUR_CORRECT_USER_ID_HERE' with the actual User ID from Step 2
-- 
-- Option A: Delete all admin records and recreate (if you know the correct ID)
-- DELETE FROM users WHERE (name = 'admin' OR email = 'abajlo15@gmail.com') 
--   AND id != 'YOUR_CORRECT_USER_ID_HERE';
--
-- Option B: Update the existing record to match the correct ID
-- UPDATE users 
-- SET id = 'YOUR_CORRECT_USER_ID_HERE',
--     email = 'abajlo15@gmail.com',
--     name = 'admin',
--     user_type = 'admin',
--     fullname = 'Admin',
--     password = 'admin',
--     credits = 1000
-- WHERE email = 'abajlo15@gmail.com' OR name = 'admin'
-- LIMIT 1;
--
-- Then delete any remaining duplicates:
-- DELETE FROM users 
-- WHERE (name = 'admin' OR email = 'abajlo15@gmail.com') 
--   AND id != 'YOUR_CORRECT_USER_ID_HERE';

-- Step 4: Verify only one admin user exists
SELECT id, email, name, user_type, credits 
FROM users 
WHERE name = 'admin' OR email = 'abajlo15@gmail.com';

-- Expected: Should return ONE row with:
-- - id: Matches User ID from auth.users
-- - email: 'abajlo15@gmail.com'
-- - name: 'admin'
-- - user_type: 'admin'

