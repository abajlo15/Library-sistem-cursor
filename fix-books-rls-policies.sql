-- Fix Row Level Security (RLS) Policies for books table
-- Run this in your Supabase SQL Editor

-- Step 1: Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'books';

-- Step 2: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow public read access" ON books;
DROP POLICY IF EXISTS "Allow admin insert" ON books;
DROP POLICY IF EXISTS "Allow admin update" ON books;
DROP POLICY IF EXISTS "Allow admin delete" ON books;
DROP POLICY IF EXISTS "Allow authenticated read" ON books;

-- Step 3: Create RLS policies for books table

-- Policy 1: Everyone (including unauthenticated) can read books
CREATE POLICY "Allow public read access" ON books
  FOR SELECT
  USING (true);

-- Policy 2: Only admins can insert books
-- Check if user is admin by user_type OR by email (for admin email)
CREATE POLICY "Allow admin insert" ON books
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id::text = auth.uid()::text
      AND (
        users.user_type = 'admin'
        OR users.email = 'abajlo15@gmail.com'
      )
    )
  );

-- Policy 3: Only admins can update books
CREATE POLICY "Allow admin update" ON books
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id::text = auth.uid()::text
      AND (
        users.user_type = 'admin'
        OR users.email = 'abajlo15@gmail.com'
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id::text = auth.uid()::text
      AND (
        users.user_type = 'admin'
        OR users.email = 'abajlo15@gmail.com'
      )
    )
  );

-- Policy 4: Only admins can delete books
CREATE POLICY "Allow admin delete" ON books
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id::text = auth.uid()::text
      AND (
        users.user_type = 'admin'
        OR users.email = 'abajlo15@gmail.com'
      )
    )
  );

-- Step 4: Ensure RLS is enabled
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

-- Step 5: Verify policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'books';

