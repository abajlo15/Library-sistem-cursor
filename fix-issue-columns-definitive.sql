-- Fix issue table columns definitively
-- Run this in your Supabase SQL Editor

-- Step 1: Check what columns currently exist in the issue table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

-- Step 2: Drop any incorrectly named columns (if they exist)
-- These might have been created with camelCase which PostgreSQL stores as lowercase
ALTER TABLE issue DROP COLUMN IF EXISTS "returnedAt";
ALTER TABLE issue DROP COLUMN IF EXISTS "returnedat";
ALTER TABLE issue DROP COLUMN IF EXISTS returnedat;
ALTER TABLE issue DROP COLUMN IF EXISTS "dueDate";
ALTER TABLE issue DROP COLUMN IF EXISTS "duedate";
ALTER TABLE issue DROP COLUMN IF EXISTS duedate;

-- Step 3: Create the columns with the correct snake_case names
-- Supabase PostgREST maps camelCase in queries to snake_case in the database
ALTER TABLE issue ADD COLUMN IF NOT EXISTS returned_at TIMESTAMPTZ;
ALTER TABLE issue ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ;

-- Step 4: Verify the columns were created correctly
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
AND column_name IN ('returned_at', 'due_date')
ORDER BY column_name;

-- Step 5: Recreate indexes if needed
DROP INDEX IF EXISTS idx_issue_returned;
CREATE INDEX IF NOT EXISTS idx_issue_returned ON issue(returned_at);

DROP INDEX IF EXISTS idx_issue_duedate;
CREATE INDEX IF NOT EXISTS idx_issue_duedate ON issue(due_date);

-- Step 6: Show all columns in issue table to verify
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

