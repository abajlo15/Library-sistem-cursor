-- Verify Admin User Setup
-- Run this in your Supabase SQL Editor to check if admin is properly configured

-- Step 1: Check if admin exists in users table
SELECT 
  id,
  fullname,
  email,
  name,
  user_type,
  credits
FROM users 
WHERE email = 'abajlo15@gmail.com' OR name = 'admin';

-- Expected Result:
-- Should return one row with:
-- - email: 'abajlo15@gmail.com'
-- - name: 'admin'
-- - user_type: 'admin'
-- - fullname: 'Admin'

-- Step 2: If user_type is NOT 'admin', fix it:
-- UPDATE users 
-- SET user_type = 'admin'
-- WHERE email = 'abajlo15@gmail.com';

-- Step 3: Verify the user_type is now 'admin'
-- SELECT id, email, name, user_type 
-- FROM users 
-- WHERE email = 'abajlo15@gmail.com';

