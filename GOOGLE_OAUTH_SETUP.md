# Google OAuth Setup Guide

The error `"Unsupported provider: provider is not enabled"` means Google OAuth is not configured in your Supabase project. Follow these steps to enable it.

## Step 1: Create Google OAuth Credentials

### 1.1 Go to Google Cloud Console
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API** (if not already enabled)

### 1.2 Create OAuth 2.0 Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. If prompted, configure the OAuth consent screen first:
   - Choose **External** (unless you have a Google Workspace)
   - Fill in the required information:
     - App name: "Library System" (or your app name)
     - User support email: Your email
     - Developer contact: Your email
   - Click **Save and Continue**
   - Add scopes: `email`, `profile`, `openid`
   - Add test users (if in testing mode)
   - Click **Save and Continue**

4. Create OAuth Client ID:
   - Application type: **Web application**
   - Name: "Library System Web Client"
   - **Authorized JavaScript origins:**
     - `http://localhost:3000` (for development)
     - `https://your-domain.vercel.app` (for production - add after deployment)
   - **Authorized redirect URIs:**
     - `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback` (Supabase callback URL)
     - **Important:** This is your Supabase project's callback URL, not your app's callback
   - Click **Create**
5. **Copy the Client ID and Client Secret** (you'll need these in Step 2)

## Step 2: Configure Google OAuth in Supabase

### 2.1 Enable Google Provider
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to **Authentication** → **Providers**
4. Find **Google** in the list of providers
5. Click **Enable** or toggle it ON

### 2.2 Add Google OAuth Credentials
1. In the Google provider settings, enter:
   - **Client ID (for OAuth)**: Paste the Client ID from Step 1.2
   - **Client Secret (for OAuth)**: Paste the Client Secret from Step 1.2
2. **Authorized Client IDs (optional)**: Leave empty unless you have multiple client IDs
3. Click **Save**

## Step 3: Verify Configuration

### 3.1 Check Redirect URLs
Make sure your Google OAuth credentials include:
- **Authorized redirect URI**: `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback`

This is your Supabase project's callback URL. You can find it in:
- Supabase Dashboard → Authentication → URL Configuration → Redirect URLs

### 3.2 Test Google Login
1. Go to your app's login page
2. Click "Sign in with Google"
3. You should be redirected to Google's login page
4. After signing in, you'll be redirected back to your app

## Troubleshooting

### Error: "Unsupported provider: provider is not enabled"
- **Solution**: Make sure you've enabled the Google provider in Supabase Dashboard → Authentication → Providers

### Error: "redirect_uri_mismatch"
- **Solution**: Check that your Google OAuth redirect URI matches exactly:
  - `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback`
- Make sure there are no trailing slashes or typos

### Error: "invalid_client"
- **Solution**: Verify your Client ID and Client Secret are correct in Supabase settings

### Google Login Works But User Not Created
- **Solution**: Check the browser console and server logs for errors
- The user should be auto-created in the `users` table via the `/auth/callback` route

## Production Setup

When deploying to production:

1. **Update Google OAuth Credentials:**
   - Go to Google Cloud Console → Your OAuth Client
   - Add production URLs:
     - **Authorized JavaScript origins**: `https://your-domain.vercel.app`
     - **Authorized redirect URIs**: `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback` (same as dev)

2. **Update Supabase Redirect URLs (if needed):**
   - Supabase Dashboard → Authentication → URL Configuration
   - Add your production URL: `https://your-domain.vercel.app/auth/callback`

## Quick Checklist

- [ ] Google Cloud project created
- [ ] OAuth consent screen configured
- [ ] OAuth 2.0 Client ID created
- [ ] Redirect URI added: `https://tfywvkklibbvkqtmqcvl.supabase.co/auth/v1/callback`
- [ ] Google provider enabled in Supabase
- [ ] Client ID and Secret added to Supabase
- [ ] Tested Google login successfully

## Need Help?

If you're still having issues:
1. Check Supabase Dashboard → Authentication → Providers → Google (should be enabled)
2. Verify your Google OAuth credentials are correct
3. Check browser console for detailed error messages
4. Verify the redirect URI matches exactly (no trailing slashes)

