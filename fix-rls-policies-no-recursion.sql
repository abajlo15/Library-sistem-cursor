-- Fix RLS Policies for users table to avoid infinite recursion
-- Run this in your Supabase SQL Editor

-- Step 1: Create a security definer function to check if user is admin
-- This function bypasses RLS and can safely check the users table
CREATE OR REPLACE FUNCTION is_admin(user_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE users.id = user_id
    AND (
      users.user_type = 'admin'
      OR users.email = 'abajlo15@gmail.com'
    )
  );
END;
$$;

-- Step 2: Drop existing policies
DROP POLICY IF EXISTS "Users can read own record" ON users;
DROP POLICY IF EXISTS "Allow user creation" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;
DROP POLICY IF EXISTS "Admins can delete users" ON users;

-- Step 3: Create updated policies that use the function to avoid recursion

-- Policy 1: Users can read their own record, OR admins can read any record
-- Use the security definer function to avoid recursion
CREATE POLICY "Users can read own record" ON users
  FOR SELECT
  USING (
    auth.uid()::text = id
    OR
    is_admin(auth.uid()::text)
  );

-- Policy 2: Allow inserting new users
-- Users can insert their own record (for signup)
-- OR admins can insert any user record (for creating administrators)
-- Use the security definer function to avoid recursion
CREATE POLICY "Allow user creation" ON users
  FOR INSERT
  WITH CHECK (
    -- Users can insert their own record
    auth.uid()::text = id
    OR
    -- Admins can insert any user record (using function to avoid recursion)
    is_admin(auth.uid()::text)
  );

-- Policy 3: Users can update their own record, OR admins can update any record
-- Use the security definer function to avoid recursion
CREATE POLICY "Users can update own record" ON users
  FOR UPDATE
  USING (
    -- Users can update their own record
    auth.uid()::text = id
    OR
    -- Admins can update any record (using function to avoid recursion)
    is_admin(auth.uid()::text)
  )
  WITH CHECK (
    -- Users can update their own record
    auth.uid()::text = id
    OR
    -- Admins can update any record (using function to avoid recursion)
    is_admin(auth.uid()::text)
  );

-- Policy 4: Admins can delete user records (but not their own)
CREATE POLICY "Admins can delete users" ON users
  FOR DELETE
  USING (
    -- Admins can delete any user record (using function to avoid recursion)
    is_admin(auth.uid()::text)
    AND
    -- But not their own record
    auth.uid()::text != id
  );

-- Step 4: Ensure RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Step 5: Grant execute permission on the function to authenticated users
GRANT EXECUTE ON FUNCTION is_admin(text) TO authenticated;

-- Step 6: Verify policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'users';

