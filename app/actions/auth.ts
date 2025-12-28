'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Login with email and password
 * Authenticates directly with Supabase Auth using email
 */
export async function loginWithEmail(email: string, password: string) {
  const supabase = await createClient()

  if (!email || !password) {
    return { error: 'Email and password are required', data: null }
  }

  // Authenticate directly with email and password
  // Normalize email to lowercase and trim whitespace
  const normalizedEmail = email.trim().toLowerCase()
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password: password.trim(),
  })

  if (error) {
    // Log the full error for debugging
    console.error('Supabase auth error:', {
      message: error.message,
      status: error.status,
      name: error.name
    })

    // Check if error is due to unconfirmed email
    if (error.message.includes('Email not confirmed') || 
        error.message.includes('email_not_confirmed') ||
        error.message.includes('Email not verified') ||
        error.message.includes('email_not_confirmed')) {
      return { 
        error: 'Please confirm your email before signing in. Check your inbox for the confirmation link.', 
        data: null 
      }
    }
    
    // Check for invalid credentials - provide more helpful message
    if (error.message.includes('Invalid login credentials') || 
        error.message.includes('invalid_credentials') ||
        error.message.includes('Invalid login') ||
        error.status === 400) {
      // For admin email, provide specific guidance (without revealing password)
      if (email.trim().toLowerCase() === 'abajlo15@gmail.com') {
        return { 
          error: 'Invalid credentials. Please verify the admin account is set up correctly in Supabase Auth.', 
          data: null 
        }
      }
      return { 
        error: 'Invalid email or password. Please check your credentials and try again.', 
        data: null 
      }
    }
    
    // User not found
    if (error.message.includes('User not found') || error.message.includes('not found')) {
      if (email.trim().toLowerCase() === 'abajlo15@gmail.com') {
        return { 
          error: 'Admin account not found. Please contact the system administrator.', 
          data: null 
        }
      }
      return { 
        error: 'Invalid email or password', 
        data: null 
      }
    }

    // Return the actual error message for debugging
    return { error: error.message || 'Invalid email or password', data: null }
  }

  // Check if email is confirmed (but allow if it's the admin user)
  if (data.user && !data.user.email_confirmed_at) {
    // For admin user, we might allow login even if not confirmed
    // (admin should be auto-confirmed during setup)
    const isAdminEmail = data.user.email?.toLowerCase() === 'abajlo15@gmail.com'
    
    if (!isAdminEmail) {
      return { 
        error: 'Please confirm your email before signing in. Check your inbox for the confirmation link.', 
        data: null 
      }
    } else {
      // Admin user - log warning but allow login
      console.warn('Admin user logging in without confirmed email. This should be fixed in Supabase Auth settings.')
    }
  }

  // Verify user exists in users table - REQUIRED for login
  // Exception: Admin email can auto-create their account
  if (data.user) {
    const isAdminEmail = data.user.email?.toLowerCase() === 'abajlo15@gmail.com'
    
    // Try to query users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, name, user_type')
      .eq('id', data.user.id)
      .single()

    // Handle query errors
    if (userError) {
      // If it's a "No rows" error, user doesn't exist (this is expected for new users)
      if (userError.message.includes('No rows') || userError.message.includes('not found')) {
        // User doesn't exist - handle below
      } else {
        // Other database errors (RLS, connection, etc.)
        console.error('Error checking users table:', {
          message: userError.message,
          code: userError.code,
          details: userError.details,
          hint: userError.hint
        })
        
        // For admin email, try to create anyway (might be RLS issue)
        if (isAdminEmail) {
          console.log('Database query failed for admin, attempting to create user record...')
          // Continue to creation logic below
        } else {
          return { 
            error: `Unable to verify your account: ${userError.message}. Please try again or contact support.`, 
            data: null 
          }
        }
      }
    }

    // If user doesn't exist in users table
    if (!userData) {
      // Only allow auto-creation for admin email
      if (isAdminEmail) {
        // Auto-create admin user
        const { error: createError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            fullname: 'Admin',
            email: data.user.email || '',
            name: 'admin',
            password: 'admin',
            user_type: 'admin',
            credits: 1000,
          })

        if (createError) {
          console.error('Error creating admin user in users table:', {
            message: createError.message,
            code: createError.code,
            details: createError.details,
            hint: createError.hint
          })
          
          // If insert fails, still allow login for admin (they can be created manually later)
          // But log the error for debugging
          console.warn('Admin user login allowed despite users table creation failure. User ID:', data.user.id)
        } else {
          console.log('Admin user record created in users table:', data.user.id)
        }
      } else {
        // Regular users must register first
        return { 
          error: 'Account not found. Please sign up first before logging in.', 
          data: null 
        }
      }
    } else {
      // User exists, but check if admin email needs to be updated to admin
      if (isAdminEmail && userData.user_type !== 'admin') {
        const { error: updateError } = await supabase
          .from('users')
          .update({ user_type: 'admin' })
          .eq('id', data.user.id)
        
        if (updateError) {
          console.error('Error updating admin user_type:', updateError)
        } else {
          console.log('Updated user_type to admin for:', data.user.email)
        }
      }
    }
  }

  return { error: null, data }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string) {
  const supabase = await createClient()

  if (!email) {
    return { error: 'Email is required', data: null }
  }

  // Normalize email to lowercase and trim whitespace
  const normalizedEmail = email.trim().toLowerCase()

  const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/reset-password`,
  })

  if (error) {
    console.error('Password reset error:', error)
    // Don't reveal if email exists or not for security
    return {
      error: 'If an account exists with this email, a password reset link has been sent.',
      data: null,
    }
  }

  // Always return success message (don't reveal if email exists)
  return {
    error: null,
    data: { message: 'If an account exists with this email, a password reset link has been sent.' },
  }
}

/**
 * Update password using the reset token
 */
export async function updatePassword(newPassword: string) {
  const supabase = await createClient()

  if (!newPassword) {
    return { error: 'Password is required', data: null }
  }

  if (newPassword.length < 6) {
    return { error: 'Password must be at least 6 characters long', data: null }
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (error) {
    console.error('Password update error:', error)
    return { error: error.message || 'Failed to update password. Please try again.', data: null }
  }

  return { error: null, data: { message: 'Password updated successfully' } }
}

