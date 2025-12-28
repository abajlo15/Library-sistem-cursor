-- Diagnose Admin Redirect Issue
-- Run these queries in your Supabase SQL Editor to find the problem

-- Step 1: Check if user exists in users table
SELECT 
  id,
  email,
  name,
  user_type,
  fullname,
  credits
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- If this returns no rows, the user doesn't exist in users table!

-- Step 2: Get the User ID from Supabase Auth
-- Go to Supabase Dashboard > Authentication > Users
-- Find user with email: abajlo15@gmail.com
-- Copy the User ID

-- Step 3: Check if user exists by ID (replace YOUR_USER_ID_HERE)
-- SELECT * FROM users WHERE id = 'YOUR_USER_ID_HERE';

-- Step 4: If user doesn't exist, create it (replace YOUR_USER_ID_HERE with actual ID)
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
--   email = 'abajlo15@gmail.com',
--   name = 'admin',
--   fullname = 'Admin';

-- Step 5: If user exists but user_type is wrong, fix it
-- UPDATE users 
-- SET user_type = 'admin'
-- WHERE email = 'abajlo15@gmail.com';

-- Step 6: Verify the fix
SELECT id, email, name, user_type 
FROM users 
WHERE email = 'abajlo15@gmail.com';

-- Expected: user_type should be 'admin'

