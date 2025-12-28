-- Comprehensive fix for issue table column names
-- Run this in your Supabase SQL Editor

-- Step 1: Check what columns actually exist
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

-- Step 2: If columns exist with camelCase, rename them to snake_case
-- Check if bookID exists and rename to book_id
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'issue' 
    AND column_name = 'bookID'
  ) THEN
    ALTER TABLE issue RENAME COLUMN "bookID" TO book_id;
  END IF;
END $$;

-- Check if userID exists and rename to user_id
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'issue' 
    AND column_name = 'userID'
  ) THEN
    ALTER TABLE issue RENAME COLUMN "userID" TO user_id;
  END IF;
END $$;

-- Check if issueTime exists and rename to issue_time
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'issue' 
    AND column_name = 'issueTime'
  ) THEN
    ALTER TABLE issue RENAME COLUMN "issueTime" TO issue_time;
  END IF;
END $$;

-- Check if dueDate exists and rename to due_date
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'issue' 
    AND column_name = 'dueDate'
  ) THEN
    ALTER TABLE issue RENAME COLUMN "dueDate" TO due_date;
  END IF;
END $$;

-- Check if returnedAt exists and rename to returned_at
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'issue' 
    AND column_name = 'returnedAt'
  ) THEN
    ALTER TABLE issue RENAME COLUMN "returnedAt" TO returned_at;
  END IF;
END $$;

-- Step 3: Verify the columns now exist with snake_case names
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

