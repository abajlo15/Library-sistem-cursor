-- FINAL FIX: Ensure Admin User is Properly Set Up
-- Run this in your Supabase SQL Editor

-- Step 1: Check current status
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

-- Step 2: Get the User ID from Supabase Auth
-- Go to: Supabase Dashboard > Authentication > Users
-- Find: abajlo15@gmail.com
-- Copy the User ID (UUID format)

-- Step 3: DELETE any existing records with wrong ID (if needed)
-- DELETE FROM users WHERE email = 'abajlo15@gmail.com' 
--   AND id != 'YOUR_USER_ID_HERE';

-- Step 4: Insert or Update Admin User (replace YOUR_USER_ID_HERE with actual ID from Step 2)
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

-- Step 5: Also update by email in case ID doesn't match
UPDATE users 
SET 
  id = 'YOUR_USER_ID_HERE',  -- Replace with User ID from auth.users
  fullname = 'Admin',
  email = 'abajlo15@gmail.com',
  name = 'admin',
  password = 'admin',
  user_type = 'admin'
WHERE email = 'abajlo15@gmail.com';

-- Step 6: Final verification - should return ONE row with user_type = 'admin'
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
-- - id: Should match User ID from auth.users (UUID format)
-- - email: 'abajlo15@gmail.com'
-- - name: 'admin'
-- - user_type: 'admin' (THIS MUST BE 'admin'!)
-- - fullname: 'Admin'
-- - credits: 1000

-- If user_type is still not 'admin', run this:
-- UPDATE users SET user_type = 'admin' WHERE email = 'abajlo15@gmail.com';

