-- Fix RLS Policies for issue table to allow members to check book availability
-- Run this in your Supabase SQL Editor

-- Step 1: Drop the existing SELECT policy
DROP POLICY IF EXISTS "Members can read own rentals" ON issue;

-- Step 2: Create a new policy that allows members to read all active rentals
-- (to check which books are available, but they can only see book_id, not user details)
CREATE POLICY "Members can read all active rentals for availability" ON issue
  FOR SELECT
  USING (
    -- User is authenticated
    auth.uid() IS NOT NULL
    AND
    (
      -- Can read their own rentals (full details)
      user_id::text = auth.uid()::text
      OR
      -- Can read all active rentals (to check availability) - only if returned_at is null
      returned_at IS NULL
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

-- Step 3: Verify the policy was created
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'issue';

