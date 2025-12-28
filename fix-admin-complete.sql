-- Complete Fix for Admin Redirect Issue
-- Run these queries in your Supabase SQL Editor

-- Step 1: Check if user exists in users table
SELECT id, email, name, user_type, fullname, credits 
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Step 2: Get the User ID from Supabase Auth
-- Go to Supabase Dashboard > Authentication > Users
-- Find user with email: abajlo15@gmail.com
-- Copy the User ID (it looks like: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)

-- Step 3: If user doesn't exist, create it (replace YOUR_USER_ID_HERE with actual ID from Step 2)
-- INSERT INTO users (id, fullname, email, name, password, user_type, credits)
-- VALUES (
--   'YOUR_USER_ID_HERE',  -- Replace with User ID from auth.users
--   'Admin',
--   'abajlo15@gmail.com',
--   'admin',
--   'admin',
--   'admin',
--   1000
-- )
-- ON CONFLICT (id) DO UPDATE 
-- SET 
--   fullname = 'Admin',
--   email = 'abajlo15@gmail.com',
--   name = 'admin',
--   password = 'admin',
--   user_type = 'admin',
--   credits = COALESCE(users.credits, 1000);

-- Step 4: If user exists but user_type is wrong, fix it
-- UPDATE users 
-- SET user_type = 'admin'
-- WHERE email = 'abajlo15@gmail.com';

-- Step 5: If user exists but ID doesn't match, update it (replace YOUR_USER_ID_HERE)
-- UPDATE users 
-- SET id = 'YOUR_USER_ID_HERE'
-- WHERE email = 'abajlo15@gmail.com';

-- Step 6: Final verification - should return one row with user_type = 'admin'
SELECT 
  id,
  email,
  email as email_column,
  name,
  user_type,
  fullname,
  credits
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Expected Result:
-- - id: Should match User ID from auth.users
-- - email: 'abajlo15@gmail.com'
-- - name: 'admin'
-- - user_type: 'admin' (THIS IS CRITICAL!)
-- - fullname: 'Admin'

