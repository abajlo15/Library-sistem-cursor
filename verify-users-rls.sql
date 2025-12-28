-- Verify and Fix RLS Policies for users table
-- Run this in your Supabase SQL Editor to check current policies

-- Step 1: Check current RLS status
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'users';

-- Step 2: Check existing policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'users';

-- Step 3: Drop and recreate policies to ensure they're correct
DROP POLICY IF EXISTS "Users can read own record" ON users;
DROP POLICY IF EXISTS "Allow user creation" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;

-- Policy 1: Users can read their own record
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

-- Step 4: Ensure RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Step 5: Verify policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'users';

