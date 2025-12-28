-- Library System Database Migration
-- Run this in your Supabase SQL Editor

-- Add credits column to users table (default 1000)
ALTER TABLE users ADD COLUMN IF NOT EXISTS credits INTEGER DEFAULT 1000;

-- Note: username column has been renamed to name (name column already exists for full name, now used for login)

-- Add due_date column to issue table
-- Note: Supabase automatically maps camelCase (dueDate) to snake_case (due_date)
ALTER TABLE issue ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ;

-- Add returned_at column to issue table (nullable, to track active rentals)
-- Note: Supabase automatically maps camelCase (returnedAt) to snake_case (returned_at)
ALTER TABLE issue ADD COLUMN IF NOT EXISTS returned_at TIMESTAMPTZ;

-- Optional: Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_issue_userid ON issue(userID);
CREATE INDEX IF NOT EXISTS idx_issue_bookid ON issue(bookID);
CREATE INDEX IF NOT EXISTS idx_issue_returned ON issue(returned_at);
CREATE INDEX IF NOT EXISTS idx_users_usertype ON users(user_type);
CREATE INDEX IF NOT EXISTS idx_books_available ON books(isAvaiable);

-- Optional: Add a check constraint to ensure credits are non-negative
ALTER TABLE users ADD CONSTRAINT check_credits_nonnegative CHECK (credits >= 0);

-- IMPORTANT: Create default admin user
-- After running this migration, you need to create the admin user:
-- 
-- Method 1: Via Supabase Dashboard (Recommended)
-- 1. Go to Authentication > Users > Add User
-- 2. Email: abajlo15@gmail.com
-- 3. Password: admin
-- 4. Auto Confirm User: Yes
-- 5. Click "Create User"
-- 6. Copy the User ID
-- 7. Run this SQL (replace USER_ID with the copied ID):
--
-- INSERT INTO users (id, email, name, user_type, credits)
-- VALUES (
--   'USER_ID',
--   'abajlo15@gmail.com',
--   'admin',
--   'admin',
--   1000
-- )
-- ON CONFLICT (id) DO NOTHING;
--
-- Method 2: Via API (after installing dependencies)
-- Visit: http://localhost:3000/api/init-admin (POST request)
-- Or use: curl -X POST http://localhost:3000/api/init-admin

