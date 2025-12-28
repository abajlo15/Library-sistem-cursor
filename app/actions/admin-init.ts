'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Initialize default admin user if it doesn't exist
 * This should be called once during setup
 */
export async function initializeAdminUser() {
  const supabase = await createClient()
  const adminEmail = 'abajlo15@gmail.com'
  const adminPassword = 'admin'

  // Check if admin user already exists in users table
  const { data: existingAdmin } = await supabase
    .from('users')
    .select('id, email, name, user_type')
    .eq('email', adminEmail)
    .single()

  if (existingAdmin) {
    // Update existing admin user to ensure all fields are correct
    const { error: updateError } = await supabase
      .from('users')
      .update({
        fullname: 'Admin',
        email: adminEmail,
        name: 'admin',
        password: adminPassword,
        user_type: 'admin',
      })
      .eq('id', existingAdmin.id)

    if (updateError) {
      return { success: false, error: `Admin exists but update failed: ${updateError.message}` }
    }

    return { success: true, message: 'Admin user already exists and has been updated' }
  }

  // Try to sign up the admin user
  // Note: This requires email confirmation to be disabled in Supabase
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: adminEmail,
    password: adminPassword,
    options: {
      data: {
        name: 'Admin',
      },
    },
  })

  if (authError) {
    // If user already exists in auth, try to sign in and create users record
    if (authError.message.includes('already registered')) {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password: adminPassword,
      })

      if (signInError || !signInData.user) {
        return { 
          success: false, 
          error: 'Admin user exists in auth but cannot sign in. Please check password or create manually.' 
        }
      }

      // Create users record with correct column names
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: signInData.user.id,
          fullname: 'Admin',
          email: adminEmail,
          name: 'admin', // username for login reference
          password: adminPassword, // Store password
          user_type: 'admin',
          credits: 1000,
        })

      if (userError) {
        return { success: false, error: userError.message }
      }

      return { success: true, message: 'Admin user created successfully' }
    }

    return { success: false, error: authError.message }
  }

  if (!authData.user) {
    return { success: false, error: 'Failed to create admin user' }
  }

  // Create users record with correct column names
  const { error: userError } = await supabase
    .from('users')
    .insert({
      id: authData.user.id,
      fullname: 'Admin',
      email: adminEmail,
      name: 'admin', // username for login reference
      password: adminPassword, // Store password
      user_type: 'admin',
      credits: 1000,
    })

  if (userError) {
    return { success: false, error: userError.message }
  }

  return { success: true, message: 'Admin user created successfully' }
}

