# Email Templates for Library System

This directory contains custom HTML email templates for the Library System.

## Email Confirmation Template

### Files:
- `confirm-signup.html` - Generic template (for reference)
- `confirm-signup-supabase.html` - Supabase-specific template with correct variables

## How to Use in Supabase

1. **Go to Supabase Dashboard**
   - Navigate to: **Authentication** → **Email Templates**
   - Select **"Confirm signup"** template

2. **Copy the Template**
   - Open `confirm-signup-supabase.html`
   - Copy the entire HTML content

3. **Paste in Supabase**
   - Paste the HTML into the email template editor
   - Make sure to use these Supabase variables:
     - `{{ .SiteURL }}` - Your site URL
     - `{{ .TokenHash }}` - The confirmation token hash
     - `{{ .Email }}` - User's email (if needed)

4. **Update the Confirmation URL**
   - The template uses: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   - This matches your confirmation route in `app/auth/confirm/route.ts`

5. **Save the Template**
   - Click "Save" in the Supabase dashboard
   - Test by signing up a new user

## Template Features

- ✅ Modern, responsive design
- ✅ Purple gradient header matching your app theme
- ✅ Large, clickable confirmation button
- ✅ Alternative text link if button doesn't work
- ✅ Professional footer
- ✅ Mobile-friendly layout

## Customization

You can customize:
- Colors: Change the purple gradient (`#8b5cf6`, `#7c3aed`) to match your brand
- Text: Modify the welcome message and instructions
- Logo: Add your logo in the header section
- Footer: Update contact information

## Testing

After setting up the template:
1. Sign up with a test email
2. Check your inbox for the confirmation email
3. Click the "Confirm Email Address" button
4. Verify you're redirected to the login page with a success message

