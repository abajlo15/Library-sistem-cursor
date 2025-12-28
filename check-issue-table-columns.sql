-- Check issue table columns and structure
-- Run this in your Supabase SQL Editor to see the actual column names

-- Step 1: Show all columns in the issue table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

-- Step 2: Check if columns exist with different casings
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
AND (
    column_name ILIKE '%book%' OR
    column_name ILIKE '%user%' OR
    column_name ILIKE '%issue%' OR
    column_name ILIKE '%due%' OR
    column_name ILIKE '%return%' OR
    column_name ILIKE '%renew%'
)
ORDER BY column_name;

-- Step 3: Check RLS policies on issue table
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE tablename = 'issue';

-- Step 4: Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'issue';

