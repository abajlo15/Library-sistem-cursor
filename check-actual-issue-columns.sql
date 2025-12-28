-- Check the actual column names in the issue table
-- Run this in your Supabase SQL Editor

-- Show all columns with their exact names
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
ORDER BY ordinal_position;

-- Check specifically for book/user related columns
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'issue'
AND (
    LOWER(column_name) LIKE '%book%' OR
    LOWER(column_name) LIKE '%user%' OR
    LOWER(column_name) LIKE '%issue%' OR
    LOWER(column_name) LIKE '%due%' OR
    LOWER(column_name) LIKE '%return%' OR
    LOWER(column_name) LIKE '%renew%'
)
ORDER BY column_name;

