# Vercel Deployment Checklist

Use this checklist to ensure everything is ready before deploying.

## Pre-Deployment Checklist

### 1. Install Git (if not installed)
- [ ] Download from: https://git-scm.com/download/win
- [ ] Install Git
- [ ] Restart terminal/command prompt after installation

### 2. Initialize Git Repository

Open PowerShell in your project directory (`d:\CursorProjects\LibrarySystem`) and run:

```powershell
# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit - Library System"
```

### 3. Create GitHub Repository

- [ ] Go to https://github.com/new
- [ ] Repository name: `library-system` (or your preferred name)
- [ ] Choose Public or Private
- [ ] **DO NOT** initialize with README, .gitignore, or license
- [ ] Click "Create repository"

### 4. Push to GitHub

After creating the repository, run these commands (replace YOUR_USERNAME):

```powershell
git remote add origin https://github.com/YOUR_USERNAME/library-system.git
git branch -M main
git push -u origin main
```

### 5. Deploy to Vercel

- [ ] Go to https://vercel.com
- [ ] Sign in with GitHub
- [ ] Click "Add New..." → "Project"
- [ ] Import your `library-system` repository
- [ ] Click "Deploy" (don't worry about env vars yet)

### 6. Get Your Vercel URL

After deployment, note your URL: `https://your-app-name.vercel.app`

### 7. Add Environment Variables in Vercel

Go to: Project → Settings → Environment Variables

Add these 4 variables:

**Variable 1:**
- Name: `NEXT_PUBLIC_SUPABASE_URL`
- Value: `https://tfywvkklibbvkqtmqcvl.supabase.co`
- Environments: ✅ Production, ✅ Preview, ✅ Development

**Variable 2:**
- Name: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Value: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmeXd2a2tsaWJidmtxdG1xY3ZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NjQzNjIsImV4cCI6MjA4MTU0MDM2Mn0.ejb3RFy7cpC1h5Zmwx0I9GvDTAa-SB2Q5nLNVSrAuno`
- Environments: ✅ Production, ✅ Preview, ✅ Development

**Variable 3:**
- Name: `SUPABASE_SERVICE_ROLE_KEY`
- Value: (Get from Supabase Dashboard → Settings → API → Service Role Key)
- Environments: ✅ Production, ✅ Preview, ✅ Development

**Variable 4:**
- Name: `NEXT_PUBLIC_SITE_URL`
- Value: `https://your-app-name.vercel.app` (your actual Vercel URL)
- Environments: ✅ Production, ✅ Preview, ✅ Development

### 8. Update Supabase Settings

Go to: Supabase Dashboard → Authentication → URL Configuration

**Site URL:**
- Change to: `https://your-app-name.vercel.app`

**Redirect URLs** (add these):
```
https://your-app-name.vercel.app/auth/callback
https://your-app-name.vercel.app/auth/confirm
https://your-app-name.vercel.app/reset-password
```

Click "Save"

### 9. Update Google OAuth

Go to: Google Cloud Console → APIs & Services → Credentials

1. Click on your OAuth 2.0 Client ID
2. **Authorized JavaScript origins** (add):
   - `https://your-app-name.vercel.app`
3. **Authorized redirect URIs** (keep existing):
   - `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback`
4. Click "Save"

### 10. Redeploy

- [ ] Go to Vercel → Your Project → Deployments
- [ ] Click three dots (⋯) on latest deployment
- [ ] Click "Redeploy"
- [ ] Wait for deployment to complete

### 11. Test Your Deployment

Visit: `https://your-app-name.vercel.app`

Test:
- [ ] Home page loads
- [ ] Login page works
- [ ] Email/password login works
- [ ] Google OAuth login works
- [ ] Admin login works
- [ ] Member features work

---

## Quick Command Reference

```powershell
# Initialize git
git init
git add .
git commit -m "Initial commit"

# Connect to GitHub
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

---

## Troubleshooting

**Build fails?**
- Check Vercel deployment logs
- Verify all environment variables are set
- Ensure `SUPABASE_SERVICE_ROLE_KEY` is set

**OAuth doesn't work?**
- Verify Supabase redirect URLs include your Vercel domain
- Check Google OAuth redirect URI
- Ensure `NEXT_PUBLIC_SITE_URL` matches your Vercel URL

**404 errors?**
- Clear browser cache
- Check routes are correct
- Verify middleware is working

---

## Need Help?

See `VERCEL_DEPLOYMENT.md` for detailed step-by-step instructions.

