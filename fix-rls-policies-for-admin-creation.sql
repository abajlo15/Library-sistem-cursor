-- Fix RLS Policies for users table to allow admins to create other admins
-- Run this in your Supabase SQL Editor

-- Step 1: Drop existing policies
DROP POLICY IF EXISTS "Users can read own record" ON users;
DROP POLICY IF EXISTS "Allow user creation" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;

-- Step 2: Create updated policies

-- Policy 1: Users can read their own record, OR admins can read any record
CREATE POLICY "Users can read own record" ON users
  FOR SELECT
  USING (
    auth.uid()::text = id
    OR
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id::text = auth.uid()::text
      AND (
        u.user_type = 'admin'
        OR u.email = 'abajlo15@gmail.com'
      )
    )
  );

-- Policy 2: Allow inserting new users
-- Users can insert their own record (for signup)
-- OR admins can insert any user record (for creating administrators)
CREATE POLICY "Allow user creation" ON users
  FOR INSERT
  WITH CHECK (
    -- Users can insert their own record
    auth.uid()::text = id
    OR
    -- Admins can insert any user record
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id::text = auth.uid()::text
      AND (
        u.user_type = 'admin'
        OR u.email = 'abajlo15@gmail.com'
      )
    )
  );

-- Policy 3: Users can update their own record, OR admins can update any record
CREATE POLICY "Users can update own record" ON users
  FOR UPDATE
  USING (
    -- Users can update their own record
    auth.uid()::text = id
    OR
    -- Admins can update any record
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id::text = auth.uid()::text
      AND (
        u.user_type = 'admin'
        OR u.email = 'abajlo15@gmail.com'
      )
    )
  )
  WITH CHECK (
    -- Users can update their own record
    auth.uid()::text = id
    OR
    -- Admins can update any record
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id::text = auth.uid()::text
      AND (
        u.user_type = 'admin'
        OR u.email = 'abajlo15@gmail.com'
      )
    )
  );

-- Step 3: Ensure RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Step 4: Verify policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'users';

