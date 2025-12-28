'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addBook(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Quick check for admin email
  if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
    // Admin email - ensure user exists in users table BEFORE inserting book
    // This is required for RLS policies to work
    const { data: userData } = await supabase
      .from('users')
      .select('user_type')
      .eq('id', user.id)
      .single()

    if (!userData || userData.user_type !== 'admin') {
      // Create/update user synchronously (not in background) so RLS can check it
      let createError = null
      
      if (!userData) {
        // User doesn't exist with this ID
        // First, check if there's a user with admin email or name that needs to be updated
        const { data: existingByEmail } = await supabase
          .from('users')
          .select('id, name')
          .eq('email', user.email)
          .single()

        const { data: existingByName } = await supabase
          .from('users')
          .select('id, email')
          .eq('name', 'admin')
          .single()

        // If there's a conflicting user, try to delete it first
        // Note: This might fail due to RLS, but we'll handle that in the insert error
        if (existingByEmail && existingByEmail.id !== user.id) {
          // Try to delete the old record with wrong ID
          // If RLS blocks this, we'll handle it in the error handler below
          void (async () => {
            try {
              await supabase
                .from('users')
                .delete()
                .eq('id', existingByEmail.id)
            } catch (err) {
              // Ignore delete errors, we'll handle in insert
            }
          })()
        } else if (existingByName && existingByName.id !== user.id) {
          // Try to delete the old record with admin name but wrong ID
          void (async () => {
            try {
              await supabase
                .from('users')
                .delete()
                .eq('id', existingByName.id)
            } catch (err) {
              // Ignore delete errors, we'll handle in insert
            }
          })()
        }

        // Now try insert
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            id: user.id,
            fullname: 'Admin',
            email: user.email,
            name: 'admin',
            password: 'admin',
            user_type: 'admin',
            credits: 1000,
          })
        createError = insertError
      } else {
        // User exists but not admin, try update
        const { error: updateError } = await supabase
          .from('users')
          .update({
            user_type: 'admin',
            fullname: 'Admin',
            email: user.email,
            name: 'admin',
            password: 'admin',
          })
          .eq('id', user.id)
        createError = updateError
      }

      if (createError) {
        console.error('Error creating/updating admin user:', {
          message: createError.message,
          code: createError.code,
          details: createError.details,
          hint: createError.hint
        })
        // If duplicate key error, the existing record needs to be cleaned up manually
        if (createError.message.includes('duplicate key') || createError.message.includes('unique constraint')) {
          // Can't automatically fix this - need manual SQL cleanup
          return { 
            error: 'Duplicate admin user detected. Please run the SQL in fix-admin-duplicate.sql to clean up, or contact support.' 
          }
        } else if (createError.message.includes('row-level security') || createError.message.includes('RLS')) {
          return { error: 'Permission denied. Please ensure RLS policies allow admin user creation. Contact support if this persists.' }
        } else {
          return { error: `Unable to verify admin access: ${createError.message}. Please try again.` }
        }
      }
    }
    // Allow admin email to proceed
  } else {
    // For other users, check user_type normally
    const { data: userData } = await supabase
      .from('users')
      .select('user_type')
      .eq('id', user.id)
      .single()

    if (userData?.user_type !== 'admin') {
      return { error: 'Unauthorized' }
    }
  }

  const title = formData.get('title') as string
  const author = formData.get('author') as string
  const publisher = formData.get('publisher') as string

  if (!title || !author || !publisher) {
    return { error: 'All fields are required' }
  }

  const { error } = await supabase
    .from('books')
    .insert({
      id: crypto.randomUUID(),
      title,
      author,
      publisher,
      isAvaiable: 'true',
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/view-books')
  return { success: true }
}

export async function getBooks() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('title')

  if (error) {
    return { error: error.message, data: [] }
  }

  return { data: data || [], error: null }
}

export async function deleteBook(bookId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'admin') {
    return { error: 'Unauthorized' }
  }

  const { error } = await supabase
    .from('books')
    .delete()
    .eq('id', bookId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/view-books')
  return { success: true }
}

