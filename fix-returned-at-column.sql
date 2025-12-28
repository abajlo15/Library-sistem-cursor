-- Fix returnedAt column in issue table
-- Run this in your Supabase SQL Editor

-- Step 1: Check if the column exists with different names
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
AND (column_name ILIKE '%returned%' OR column_name ILIKE '%return%');

-- Step 2: Check current columns in issue table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

-- Step 3: Add the returnedAt column if it doesn't exist
-- PostgreSQL stores unquoted identifiers in lowercase, so we'll create it as returned_at
-- Supabase will automatically map camelCase (returnedAt) to snake_case (returned_at)
ALTER TABLE issue ADD COLUMN IF NOT EXISTS returned_at TIMESTAMPTZ;

-- Step 4: If you already have a column with a different name, rename it
-- Uncomment and modify if needed:
-- ALTER TABLE issue RENAME COLUMN "returnedAt" TO returned_at;
-- OR
-- ALTER TABLE issue RENAME COLUMN "returnedat" TO returned_at;
-- OR
-- ALTER TABLE issue RENAME COLUMN returnedAt TO returned_at;

-- Step 5: Verify the column was created
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
AND column_name = 'returned_at';

-- Step 6: Also ensure dueDate column exists (it might be due_date)
ALTER TABLE issue ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ;

-- If dueDate exists with different casing, you might need to rename it:
-- Check first: SELECT column_name FROM information_schema.columns WHERE table_name = 'issue' AND column_name ILIKE '%due%';
-- Then rename if needed: ALTER TABLE issue RENAME COLUMN "dueDate" TO due_date;

