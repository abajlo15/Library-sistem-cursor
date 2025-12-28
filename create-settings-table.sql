- Create Settings Table

-- Run this in your Supabase SQL Editor

-- Create settings table (singleton - only one row)
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  rental_period_days INTEGER NOT NULL DEFAULT 7,
  credits_per_day INTEGER NOT NULL DEFAULT 14,
  default_member_credits INTEGER NOT NULL DEFAULT 1000,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings if they don't exist
INSERT INTO settings (id, rental_period_days, credits_per_day, default_member_credits)
VALUES (1, 7, 14, 1000)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policy: Only admins can read settings
CREATE POLICY "Admins can read settings"
ON settings FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()::text
    AND (users.user_type = 'admin' OR users.email = 'abajlo15@gmail.com')
  )
);

-- Create policy: Only admins can update settings
CREATE POLICY "Admins can update settings"
ON settings FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()::text
    AND (users.user_type = 'admin' OR users.email = 'abajlo15@gmail.com')
  )
);

-- Grant permissions
GRANT SELECT, UPDATE ON settings TO authenticated;

