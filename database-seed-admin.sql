-- Create default admin user
-- Run this in your Supabase SQL Editor after running database-migration.sql

-- First, create the auth user (you'll need to do this via Supabase Dashboard or API)
-- Then run this to create the users record:

-- Option 1: If you've already created the auth user with email 'abajlo15@gmail.com'
-- Replace 'USER_ID_FROM_AUTH' with the actual user ID from auth.users table
-- You can get it by running: SELECT id FROM auth.users WHERE email = 'abajlo15@gmail.com';

-- Insert into users table (replace USER_ID_FROM_AUTH with actual ID)
-- INSERT INTO users (id, email, name, user_type, credits)
-- VALUES (
--   'USER_ID_FROM_AUTH',
--   'abajlo15@gmail.com',
--   'admin',
--   'admin',
--   1000
-- );

-- Option 2: Use this function to create admin user via Supabase Dashboard
-- Go to Authentication > Users > Add User
-- Email: abajlo15@gmail.com
-- Password: admin
-- Auto Confirm User: Yes
-- Then run the INSERT above with the user ID

