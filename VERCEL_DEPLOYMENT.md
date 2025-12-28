# Vercel Deployment Guide - Step by Step

This guide will walk you through deploying your Library System to Vercel.

## Prerequisites Checklist

- [ ] GitHub account
- [ ] Vercel account (sign up at https://vercel.com)
- [ ] Git installed on your computer
- [ ] Your Supabase project ready
- [ ] Google OAuth credentials ready

---

## Step 1: Install Git (if not installed)

Download Git from: https://git-scm.com/download/win

After installation, restart your terminal/command prompt.

---

## Step 2: Initialize Git Repository

Open PowerShell or Command Prompt in your project directory and run:

```powershell
cd d:\CursorProjects\LibrarySystem

# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit - Library System ready for deployment"
```

---

## Step 3: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `library-system` (or any name you prefer)
3. Description: "Library Management System with Next.js and Supabase"
4. Choose **Public** or **Private**
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

---

## Step 4: Push Code to GitHub

After creating the repository, GitHub will show you commands. Run these in your project directory:

```powershell
# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/library-system.git

# Rename branch to main
git branch -M main

# Push code
git push -u origin main
```

You'll be prompted for your GitHub username and password (or use a Personal Access Token).

---

## Step 5: Deploy to Vercel

### Option A: Via Vercel Dashboard (Easiest)

1. **Sign in to Vercel**
   - Go to https://vercel.com
   - Click "Sign Up" or "Log In"
   - Choose "Continue with GitHub"

2. **Import Project**
   - Click "Add New..." → "Project"
   - Find your `library-system` repository
   - Click "Import"

3. **Configure Project**
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./` (default)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)
   - Install Command: `npm install` (auto-detected)
   - **Click "Deploy"** (we'll add environment variables after)

4. **Wait for First Deployment**
   - Vercel will build your project
   - Note your deployment URL: `https://your-app-name.vercel.app`

---

## Step 6: Add Environment Variables

After the first deployment:

1. **Go to Project Settings**
   - In your Vercel project dashboard
   - Click "Settings" → "Environment Variables"

2. **Add These Variables:**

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
   - Value: (Get this from Supabase Dashboard → Settings → API → Service Role Key)
   - Environments: ✅ Production, ✅ Preview, ✅ Development
   - ⚠️ **Important:** Keep this secret!

   **Variable 4:**
   - Name: `NEXT_PUBLIC_SITE_URL`
   - Value: `https://your-app-name.vercel.app` (replace with your actual Vercel URL)
   - Environments: ✅ Production, ✅ Preview, ✅ Development

3. **Save All Variables**

---

## Step 7: Update Supabase Settings

### 7.1 Update Site URL and Redirect URLs

1. Go to **Supabase Dashboard** → **Authentication** → **URL Configuration**

2. **Site URL:**
   - Change to: `https://your-app-name.vercel.app`

3. **Redirect URLs** (add these):
   ```
   https://your-app-name.vercel.app/auth/callback
   https://your-app-name.vercel.app/auth/confirm
   https://your-app-name.vercel.app/reset-password
   ```

4. **Click "Save"**

### 7.2 Update Google OAuth Redirect URI

1. Go to **Google Cloud Console** → **APIs & Services** → **Credentials**

2. Click on your **OAuth 2.0 Client ID**

3. **Authorized JavaScript origins** (add):
   ```
   https://your-app-name.vercel.app
   ```

4. **Authorized redirect URIs** (keep existing, add if needed):
   ```
   https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback
   ```

5. **Click "Save"**

---

## Step 8: Redeploy

1. Go to your **Vercel project** → **Deployments**
2. Click the **three dots (⋯)** on the latest deployment
3. Click **"Redeploy"**
4. Wait for deployment to complete

---

## Step 9: Test Your Deployment

Visit: `https://your-app-name.vercel.app`

Test:
- [ ] Home page loads
- [ ] Login page works
- [ ] Email/password login works
- [ ] Google OAuth login works
- [ ] Admin login works
- [ ] Member features work

---

## Troubleshooting

### Build Fails
- Check build logs in Vercel Dashboard
- Ensure all environment variables are set
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set

### OAuth Doesn't Work
- Verify Supabase redirect URLs include your Vercel domain
- Check Google OAuth redirect URI is correct
- Ensure `NEXT_PUBLIC_SITE_URL` matches your Vercel URL

### 404 Errors
- Clear browser cache
- Check that routes are correct
- Verify middleware is working

### Environment Variables Not Working
- Make sure variables are added for the correct environment (Production/Preview)
- Redeploy after adding variables
- Check variable names match exactly (case-sensitive)

---

## Next Steps After Deployment

1. **Custom Domain (Optional)**
   - Project → Settings → Domains
   - Add your domain

2. **Monitor Deployments**
   - Vercel automatically deploys on every push to `main`
   - Preview deployments for other branches

3. **Set Up Analytics (Optional)**
   - Vercel Analytics
   - Supabase Analytics

---

## Quick Reference

**Your Vercel URL:** `https://your-app-name.vercel.app`

**Supabase Project:** `https://tfywvkklibbvkqtmqcvl.supabase.co`

**Required Environment Variables:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

---

## Need Help?

If you encounter issues:
1. Check Vercel deployment logs
2. Check browser console for errors
3. Verify all environment variables are set
4. Ensure Supabase and Google OAuth settings are updated

