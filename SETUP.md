# Quick Setup Guide

## Prerequisites
- Node.js 18+ installed
- Supabase account with project created
- Google OAuth credentials (for Google login)

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Migration
Run the SQL in `database-migration.sql` in your Supabase SQL Editor:
- Adds `credits` column to USERS table
- Adds `dueDate` and `returnedAt` columns to ISSUE table
- Creates indexes for better performance

### 3. Environment Variables
Create `.env.local` file:
```
NEXT_PUBLIC_SUPABASE_URL=https://tfywvkklibbvkqtmqcvl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmeXd2a2tsaWJidmtxdG1xY3ZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NjQzNjIsImV4cCI6MjA4MTU0MDM2Mn0.ejb3RFy7cpC1h5Zmwx0I9GvDTAa-SB2Q5nLNVSrAuno
```

### 4. Configure Google OAuth in Supabase
1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Google provider
3. Add Google OAuth Client ID and Secret
4. Add redirect URL: `http://localhost:3000/auth/callback` (dev) or your production URL

### 5. Create Default Admin User

**Default Admin Credentials:**
- Name: `admin`
- Email: `abajlo15@gmail.com`
- Password: `admin`

**Steps:**
1. Go to Supabase Dashboard > Authentication > Users > Add User
2. Email: `abajlo15@gmail.com`
3. Password: `admin`
4. **Auto Confirm User: Yes** (important!)
5. Click "Create User"
6. Copy the User ID
7. In SQL Editor, run (replace `USER_ID` with the copied ID):
   ```sql
   INSERT INTO USERS (id, email, name, user_type, credits)
   VALUES (
     'USER_ID',
     'abajlo15@gmail.com',
     'admin',
     'admin',
     1000
   )
   ON CONFLICT (id) DO NOTHING;
   ```

**Alternative:** After starting the dev server, you can initialize via API:
```bash
curl -X POST http://localhost:3000/api/init-admin
```

### 6. Run Development Server
```bash
npm run dev
```

Visit http://localhost:3000

## Features Implemented

✅ Google OAuth authentication
✅ Email/password authentication  
✅ Admin portal with sidebar navigation
✅ Member portal with book browsing
✅ Book rental system (rent/return/renew)
✅ Credit management (14 credits/day, 98 credits per 7-day rental)
✅ Admin can add credits to members
✅ Role-based access control
✅ Responsive UI matching provided designs

## Important Notes

- Email confirmation should be disabled in Supabase for easier testing
- For production, consider enabling RLS policies in Supabase
- Service role key is optional (only needed for admin.createUser, which we handle differently)
- All users default to 'member' type - update manually to 'admin' via SQL

