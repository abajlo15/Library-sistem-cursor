'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addAdmin(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if user is admin - allow admin email even if user_type check fails
  const isAdminEmail = user.email?.toLowerCase() === 'abajlo15@gmail.com'
  
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  // Allow admin email or users with admin user_type
  if (!isAdminEmail && userData?.user_type !== 'admin') {
    return { error: 'Unauthorized' }
  }

  const fullname = formData.get('fullname') as string
  const username = formData.get('username') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!fullname || !username || !email || !password) {
    return { error: 'Full name, username, email, and password are required' }
  }

  // Check if username already exists (username is stored in 'name' column)
  const { data: existingUsername } = await supabase
    .from('users')
    .select('id')
    .eq('name', username)
    .single()

  if (existingUsername) {
    return { error: 'Username already taken' }
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase()

  // Check if email already exists in users table
  const { data: existingEmail } = await supabase
    .from('users')
    .select('id')
    .eq('email', normalizedEmail)
    .single()

  if (existingEmail) {
    return { error: 'User with this email already exists' }
  }

  // Use admin client to create user in Supabase Auth (bypasses email validation and allows creating users even if they exist)
  let adminClient
  try {
    adminClient = createAdminClient()
  } catch (err) {
    console.error('Error creating admin client:', err)
    return { error: 'Admin client not available. Please ensure SUPABASE_SERVICE_ROLE_KEY is set in .env.local' }
  }

  // Check if user already exists in Supabase Auth
  let authUser
  try {
    const { data: { users } } = await adminClient.auth.admin.listUsers()
    authUser = users?.find((u: any) => u.email?.toLowerCase() === normalizedEmail)
  } catch (err) {
    console.error('Error checking existing users:', err)
  }

  let userId: string

  if (authUser) {
    // User exists in Auth, use existing ID
    userId = authUser.id
    // Update the user's password and metadata
    try {
      await adminClient.auth.admin.updateUserById(userId, {
        password: password,
        user_metadata: {
          fullname,
          username,
        },
      })
    } catch (err: any) {
      console.error('Error updating existing auth user:', err)
      return { error: `Failed to update existing user: ${err.message}` }
    }
  } else {
    // Create new user in Supabase Auth using admin client
    try {
      const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email: normalizedEmail,
        password: password,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
          fullname,
          username,
        },
      })

      if (createError || !newUser.user) {
        return { error: createError?.message || 'Failed to create administrator in Supabase Auth' }
      }

      userId = newUser.user.id
    } catch (err: any) {
      console.error('Error creating auth user:', err)
      return { error: `Failed to create administrator: ${err.message}` }
    }
  }

  // Create user record in users table with user_type 'admin'
  // Use admin client to bypass RLS if needed
  const insertClient = adminClient || supabase
  
  const { error: userError } = await insertClient
    .from('users')
    .insert({
      id: userId,
      fullname: fullname,
      email: normalizedEmail,
      name: username, // username goes to 'name' column
      password: password, // Store password in database
      user_type: 'admin', // Create as admin
      credits: 1000,
    })

  if (userError) {
    return { error: userError.message }
  }

  revalidatePath('/admin/view-members')
  revalidatePath('/admin/create-admin')
  return { success: true }
}

export async function getMembers() {
  const supabase = await createClient()
  
  // Verify user is authenticated and is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated', data: [] }
  }

  // Check if user is admin - allow admin email even if user_type check fails
  const isAdminEmail = user.email?.toLowerCase() === 'abajlo15@gmail.com'
  
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  // Allow admin email or users with admin user_type
  if (!isAdminEmail && userData?.user_type !== 'admin') {
    return { error: 'Unauthorized', data: [] }
  }

  // Query members - RLS should allow admins to read all records
  // First, try to get all users to see if RLS is working
  const { data: allUsers, error: allUsersError } = await supabase
    .from('users')
    .select('id, name, email, user_type, credits')
    .order('name')

  if (allUsersError) {
    console.error('Error fetching all users (RLS check):', {
      message: allUsersError.message,
      code: allUsersError.code,
      details: allUsersError.details,
      hint: allUsersError.hint
    })
    return { 
      error: `RLS Error: ${allUsersError.message}. Make sure you've run fix-rls-policies-no-recursion.sql in Supabase.`, 
      data: [] 
    }
  }

  // Filter members from the results
  const members = (allUsers || []).filter((user: any) => user.user_type === 'member')

  return { data: members, error: null }
}

export async function getAdmins() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('user_type', 'admin')
    .order('name')

  if (error) {
    return { error: error.message, data: [] }
  }

  return { data: data || [], error: null }
}

export async function deleteMember(userId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if user is admin - allow admin email even if user_type check fails
  const isAdminEmail = user.email?.toLowerCase() === 'abajlo15@gmail.com'
  
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  // Allow admin email or users with admin user_type
  if (!isAdminEmail && userData?.user_type !== 'admin') {
    return { error: 'Unauthorized' }
  }

  // Prevent deleting yourself
  if (user.id === userId) {
    return { error: 'You cannot delete your own account' }
  }

  // Check if the user to delete is a member (don't allow deleting admins)
  const { data: targetUser } = await supabase
    .from('users')
    .select('user_type, name, email')
    .eq('id', userId)
    .single()

  if (!targetUser) {
    return { error: 'User not found' }
  }

  if (targetUser.user_type === 'admin') {
    return { error: 'Cannot delete administrator accounts' }
  }

  // Delete from Supabase Auth first (requires service role key)
  try {
    const adminClient = createAdminClient()
    
    // Verify the user exists in Auth before trying to delete
    const { data: authUser, error: getUserError } = await adminClient.auth.admin.getUserById(userId)
    
    if (getUserError && !getUserError.message.includes('not found')) {
      console.error('Error checking user in Auth:', getUserError)
      // If it's not a "not found" error, something else is wrong
      return { 
        error: `Cannot verify user in authentication: ${getUserError.message}` 
      }
    }
    
    // If user doesn't exist in Auth, that's okay - just log it and continue
    if (!authUser) {
      console.warn('User not found in Supabase Auth (may have been deleted already):', userId)
    } else {
      // User exists in Auth, delete them
      const { error: authDeleteError } = await adminClient.auth.admin.deleteUser(userId)
      
      if (authDeleteError) {
        console.error('Error deleting user from Supabase Auth:', {
          message: authDeleteError.message,
          status: authDeleteError.status,
          name: authDeleteError.name
        })
        // Don't continue - return error so user knows Auth deletion failed
        return { 
          error: `Failed to delete user from authentication: ${authDeleteError.message}. User was not deleted from users table.` 
        }
      } else {
        console.log('User deleted from Supabase Auth:', userId)
      }
    }
  } catch (error: any) {
    console.error('Error creating admin client or deleting from Auth:', {
      message: error.message,
      stack: error.stack
    })
    
    // If service role key is not set, return error
    if (error.message.includes('SUPABASE_SERVICE_ROLE_KEY')) {
      return { 
        error: 'SUPABASE_SERVICE_ROLE_KEY is not set. Cannot delete user from Supabase Auth. Please add the service role key to your .env.local file and restart the server.' 
      }
    }
    
    // Other errors - still try to delete from users table but warn
    console.warn('Auth deletion failed, but continuing with users table deletion:', error.message)
  }

  // Delete the user from users table
  const { error: deleteError, data: deleteData } = await supabase
    .from('users')
    .delete()
    .eq('id', userId)
    .select()

  if (deleteError) {
    console.error('Error deleting member from users table:', {
      message: deleteError.message,
      code: deleteError.code,
      details: deleteError.details,
      hint: deleteError.hint
    })
    
    // Check if it's an RLS error
    if (deleteError.message.includes('row-level security') || 
        deleteError.message.includes('RLS') ||
        deleteError.code === '42501') {
      return { 
        error: `Permission denied: ${deleteError.message}. Make sure you've run the fix-rls-policies-no-recursion.sql script in Supabase to add the DELETE policy.` 
      }
    }
    
    return { error: `Failed to delete member: ${deleteError.message}` }
  }

  // Check if any rows were actually deleted
  if (!deleteData || deleteData.length === 0) {
    console.warn('Delete operation completed but no rows were deleted. User ID:', userId)
    return { error: 'User was not deleted. The user may not exist or you may not have permission.' }
  }

  console.log('Member deleted successfully from users table:', userId)
  revalidatePath('/admin/view-members')
  return { success: true }
}

