-- Fix Admin User Type - Set user_type to 'admin' for abajlo15@gmail.com
-- Run this in your Supabase SQL Editor

-- Step 1: Check current user_type
SELECT id, email, name, user_type, fullname, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Step 2: Update user_type to 'admin'
UPDATE users 
SET 
  user_type = 'admin',
  fullname = COALESCE(fullname, 'Admin'),
  name = COALESCE(name, 'admin')
WHERE email = 'abajlo15@gmail.com';

-- Step 3: Verify the update
SELECT id, email, name, user_type, fullname, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Expected Result:
-- - email: 'abajlo15@gmail.com'
-- - name: 'admin'
-- - user_type: 'admin'
-- - fullname: 'Admin'

-- If the user doesn't exist, you need to create it first:
-- 1. Get the User ID from Supabase Auth (Authentication > Users)
-- 2. Run this (replace YOUR_USER_ID_HERE):
--
-- INSERT INTO users (id, fullname, email, name, password, user_type, credits)
-- VALUES (
--   'YOUR_USER_ID_HERE',
--   'Admin',
--   'abajlo15@gmail.com',
--   'admin',
--   'admin',
--   'admin',
--   1000
-- )
-- ON CONFLICT (id) DO UPDATE 
-- SET 
--   user_type = 'admin',
--   fullname = 'Admin',
--   email = 'abajlo15@gmail.com',
--   name = 'admin';

