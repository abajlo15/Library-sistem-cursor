'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function signUp(formData: FormData) {
  const supabase = await createClient()

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!name || !email || !password) {
    return { error: 'All fields are required' }
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase()

  // Use admin client for checking duplicates (bypasses RLS)
  // Since user isn't authenticated yet, RLS would block regular queries
  let adminClient
  try {
    adminClient = createAdminClient()
  } catch (err) {
    console.error('Error creating admin client for signup check:', err)
    // Continue without admin client - we'll handle errors during insert
  }

  const clientToUse = adminClient || supabase

  // Check if username already exists (username is stored in 'name' column)
  const { data: existingUsername, error: usernameCheckError } = await clientToUse
    .from('users')
    .select('id')
    .eq('name', name)
    .single()

  // If error is not "no rows found", it might be RLS blocking - log but continue
  if (usernameCheckError && usernameCheckError.code !== 'PGRST116') {
    console.warn('Error checking username (may be RLS):', usernameCheckError.message)
  }

  if (existingUsername) {
    return { error: 'Username already taken' }
  }

  // Check if email already exists
  const { data: existingEmail, error: emailCheckError } = await clientToUse
    .from('users')
    .select('id')
    .eq('email', normalizedEmail)
    .single()

  // If error is not "no rows found", it might be RLS blocking - log but continue
  if (emailCheckError && emailCheckError.code !== 'PGRST116') {
    console.warn('Error checking email (may be RLS):', emailCheckError.message)
  }

  if (existingEmail) {
    return { error: 'Email already registered' }
  }

  // Create auth user (with email confirmation enabled)
  // Store name in user_metadata so it's available after email confirmation
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/confirm`,
      data: {
        name: name,
        fullname: name, // Also store as fullname for compatibility
        username: name, // Also store as username for compatibility
      },
    },
  })

  if (authError) {
    return { error: authError.message || 'Failed to create account' }
  }

  // If user is created but email needs confirmation
  if (authData.user && !authData.session) {
    // Don't create user record yet - wait for email confirmation
    // The user record will be created in the confirmation callback
    return { 
      success: true, 
      needsConfirmation: true,
      message: 'Account created! Please check your email to confirm your account before signing in.' 
    }
  }

  // If email confirmation is disabled and user is immediately confirmed
  if (authData.user && authData.session) {
    // Use admin client for user creation if available (bypasses RLS)
    // This ensures the user record is created even if session isn't fully established
    const insertClient = adminClient || supabase
    
    // Create user record immediately with correct column names
    const { error: userError } = await insertClient
      .from('users')
      .insert({
        id: authData.user.id,
        fullname: name, // Use name as fullname
        email: normalizedEmail,
        name: name, // username goes to 'name' column
        password: password, // Store password in database
        user_type: 'member', // not 'user'
        credits: 1000,
      })

    if (userError) {
      // Check if it's a duplicate key error (username or email conflict)
      if (userError.code === '23505') {
        if (userError.message.includes('name') || userError.message.includes('username')) {
          return { error: 'Username already taken' }
        }
        if (userError.message.includes('email')) {
          return { error: 'Email already registered' }
        }
        return { error: 'An account with this information already exists' }
      }
      
      console.error('Error creating user record during signup:', {
        message: userError.message,
        code: userError.code,
        details: userError.details,
        hint: userError.hint
      })
      return { error: `Failed to create account: ${userError.message}` }
    }

    return { success: true, message: 'Account created successfully! You can now sign in.' }
  }

  return { error: 'Failed to create account' }
}

