# Library System

A Next.js library management system with Supabase backend, Google OAuth authentication, and role-based access control.

## Features

- **Authentication**: Google OAuth and email/password login
- **Admin Portal**: Add books, manage members, view all data, configure settings
- **Member Portal**: Browse books, rent/return/renew books
- **Credit System**: 14 credits per day rental cost (98 credits for 7-day rental)
- **Role-Based Access**: Admin and Member roles with different permissions

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory with:

```
NEXT_PUBLIC_SUPABASE_URL=https://tfywvkklibbvkqtmqcvl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmeXd2a2tsaWJidmtxdG1xY3ZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NjQzNjIsImV4cCI6MjA4MTU0MDM2Mn0.ejb3RFy7cpC1h5Zmwx0I9GvDTAa-SB2Q5nLNVSrAuno
SUPABASE_SERVICE_ROLE_KEY=(optional, for admin user creation)
```

### 3. Database Setup

Run these SQL commands in your Supabase SQL editor to add required columns:

```sql
-- Add credits column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS credits INTEGER DEFAULT 1000;

-- Add dueDate column to issue table
ALTER TABLE issue ADD COLUMN IF NOT EXISTS dueDate TIMESTAMPTZ;

-- Add returnedAt column to issue table
ALTER TABLE issue ADD COLUMN IF NOT EXISTS returnedAt TIMESTAMPTZ;
```

### 4. Configure Google OAuth in Supabase

**Important:** The error "Unsupported provider: provider is not enabled" means Google OAuth is not configured. See `GOOGLE_OAUTH_SETUP.md` for detailed instructions.

**Quick Steps:**
1. Create Google OAuth credentials in [Google Cloud Console](https://console.cloud.google.com/)
2. Go to Supabase Dashboard → Authentication → Providers
3. Enable Google provider
4. Add your Google OAuth credentials (Client ID and Client Secret)
5. **Authorized redirect URI in Google Console:** `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback`
   - This is your Supabase callback URL, NOT your app's URL

**For detailed step-by-step instructions, see `GOOGLE_OAUTH_SETUP.md`**

### 5. Create Default Admin User

The default admin credentials are:
- **Name:** `admin`
- **Email:** `abajlo15@gmail.com`
- **Password:** `admin`

**Option A: Via Supabase Dashboard (Recommended)**
1. Go to Authentication > Users > Add User
2. Email: `abajlo15@gmail.com`
3. Password: `admin`
4. Auto Confirm User: **Yes** (important!)
5. Click "Create User"
6. Copy the User ID from the created user
7. In SQL Editor, run (replace `USER_ID` with the copied ID):
   ```sql
   INSERT INTO users (id, email, name, user_type, credits)
   VALUES (
     'USER_ID',
     'abajlo15@gmail.com',
     'admin',
     'admin',
     1000
   )
   ON CONFLICT (id) DO NOTHING;
   ```

**Option B: Via API Endpoint**
After starting the dev server, make a POST request to:
```bash
curl -X POST http://localhost:3000/api/init-admin
```
Or visit the URL in your browser (though POST is required, so use a tool like Postman or curl).

**Note:** Make sure email confirmation is disabled in Supabase Settings > Authentication for this to work automatically.

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── actions/          # Server actions for business logic
│   │   ├── books.ts
│   │   ├── members.ts
│   │   ├── rentals.ts
│   │   └── credits.ts
│   ├── admin/            # Admin portal pages
│   │   ├── add-book/
│   │   ├── view-books/
│   │   ├── add-member/
│   │   ├── view-members/
│   │   └── settings/
│   ├── member/           # Member portal pages
│   │   └── books/
│   ├── auth/             # Authentication routes
│   ├── login/            # Login page
│   └── layout.tsx        # Root layout
├── components/           # React components
│   ├── AdminSidebar.tsx
│   ├── BookCard.tsx
│   ├── MemberHeader.tsx
│   └── ...
├── lib/
│   └── supabase/        # Supabase client utilities
└── middleware.ts         # Route protection
```

## Key Features

### Rental System
- **Rent**: 98 credits upfront (14 credits × 7 days)
- **Return**: No credit refund
- **Renew**: Additional 98 credits, extends due date by 7 days
- **Unlimited renewals** allowed

### Credit Management
- New members start with 1000 credits
- Only admins can add credits to members
- Credits are deducted upfront when renting

### Book Management
- Admins can add/delete books
- Books show availability status
- Members can see which books they've rented

## Deployment to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Update Google OAuth redirect URL to your Vercel domain
5. Deploy!

## Notes

- Email confirmation should be disabled in Supabase for easier testing (or handle confirmation flow)
- For production, consider using Supabase Service Role Key for admin operations
- Row Level Security (RLS) policies should be configured in Supabase for data protection

