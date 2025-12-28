-- Fix RLS Policies for issue table
-- Run this in your Supabase SQL Editor

-- Step 1: Check if RLS is enabled on issue table
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'issue';

-- Step 2: Drop existing policies if they exist
DROP POLICY IF EXISTS "Members can create rentals" ON issue;
DROP POLICY IF EXISTS "Members can read own rentals" ON issue;
DROP POLICY IF EXISTS "Members can update own rentals" ON issue;
DROP POLICY IF EXISTS "Admins can read all rentals" ON issue;

-- Step 3: Enable RLS on issue table (if not already enabled)
ALTER TABLE issue ENABLE ROW LEVEL SECURITY;

-- Step 4: Create RLS policies

-- Policy 1: Members can create rental records (insert) for themselves
CREATE POLICY "Members can create rentals" ON issue
  FOR INSERT
  WITH CHECK (
    -- User must be authenticated
    auth.uid() IS NOT NULL
    AND
    -- User must be a member
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id::text = auth.uid()::text
      AND users.user_type = 'member'
    )
    AND
    -- User can only create rentals for themselves
    user_id::text = auth.uid()::text
  );

-- Policy 2: Members can read their own rental records
CREATE POLICY "Members can read own rentals" ON issue
  FOR SELECT
  USING (
    -- User is authenticated and is a member
    auth.uid() IS NOT NULL
    AND
    (
      -- Can read their own rentals
      user_id::text = auth.uid()::text
      OR
      -- Admins can read all rentals
      EXISTS (
        SELECT 1 FROM users
        WHERE users.id::text = auth.uid()::text
        AND (
          users.user_type = 'admin'
          OR users.email = 'abajlo15@gmail.com'
        )
      )
    )
  );

-- Policy 3: Members can update their own rental records (for returns/renewals)
CREATE POLICY "Members can update own rentals" ON issue
  FOR UPDATE
  USING (
    -- User must be authenticated
    auth.uid() IS NOT NULL
    AND
    (
      -- Can update their own rentals
      user_id::text = auth.uid()::text
      OR
      -- Admins can update any rentals
      EXISTS (
        SELECT 1 FROM users
        WHERE users.id::text = auth.uid()::text
        AND (
          users.user_type = 'admin'
          OR users.email = 'abajlo15@gmail.com'
        )
      )
    )
  )
  WITH CHECK (
    -- User must be authenticated
    auth.uid() IS NOT NULL
    AND
    (
      -- Can update their own rentals
      user_id::text = auth.uid()::text
      OR
      -- Admins can update any rentals
      EXISTS (
        SELECT 1 FROM users
        WHERE users.id::text = auth.uid()::text
        AND (
          users.user_type = 'admin'
          OR users.email = 'abajlo15@gmail.com'
        )
      )
    )
  );

-- Step 5: Verify policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'issue';

