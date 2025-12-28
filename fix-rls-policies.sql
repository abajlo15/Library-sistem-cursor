-- Fix Row Level Security (RLS) Policies for users table
-- Run this in your Supabase SQL Editor

-- Step 1: Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'users';

-- Step 2: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can read own record" ON users;
DROP POLICY IF EXISTS "Allow user creation" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON users;

-- Step 3: Create correct RLS policies
-- Policy 1: Users can read their own record
-- Cast auth.uid() to text to match VARCHAR id column
CREATE POLICY "Users can read own record" ON users
  FOR SELECT
  USING (auth.uid()::text = id);

-- Policy 2: Allow inserting new users (for signup and admin creation)
-- This allows authenticated users to insert their own record
CREATE POLICY "Allow user creation" ON users
  FOR INSERT
  WITH CHECK (auth.uid()::text = id);

-- Policy 3: Users can update their own record
CREATE POLICY "Users can update own record" ON users
  FOR UPDATE
  USING (auth.uid()::text = id)
  WITH CHECK (auth.uid()::text = id);

-- Step 4: Verify RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Step 5: Test - This should work now
-- Try logging in again with admin credentials

