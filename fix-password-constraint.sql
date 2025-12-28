-- Fix password unique constraint issue
-- Run this in your Supabase SQL Editor

-- Step 1: Check existing constraints on password column
SELECT 
    conname AS constraint_name,
    contype AS constraint_type
FROM pg_constraint
WHERE conrelid = 'users'::regclass
AND conname LIKE '%password%';

-- Step 2: Drop the unique constraint on password column
-- This constraint doesn't make sense - multiple users can have the same password
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_password_key;

-- Step 3: Make password column nullable (if not already)
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

-- Step 4: Update existing empty password values to NULL
UPDATE users SET password = NULL WHERE password = '';

-- Step 5: Verify the constraint is removed
SELECT 
    conname AS constraint_name,
    contype AS constraint_type
FROM pg_constraint
WHERE conrelid = 'users'::regclass
AND conname LIKE '%password%';
-- Should return no rows (or only check constraints, not unique constraints)

