import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const token_hash = requestUrl.searchParams.get('token_hash')
  const type = requestUrl.searchParams.get('type')
  const next = requestUrl.searchParams.get('next') || '/login'
  const origin = requestUrl.origin

  const supabase = await createClient()

  // Handle email confirmation via token_hash (Supabase email confirmation links)
  if (token_hash && type) {
    const { error: verifyError } = await supabase.auth.verifyOtp({
      type: type as any,
      token_hash,
    })

    if (verifyError) {
      console.error('Error verifying email confirmation token:', verifyError)
      return NextResponse.redirect(`${origin}/login?error=invalid_token`)
    }

    // Get the confirmed user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      console.error('Error getting user after confirmation:', userError)
      return NextResponse.redirect(`${origin}/login?error=user_not_found`)
    }

    // Extract name from user metadata (set during signup)
    // The name was stored in user_metadata.name during signup
    const userName = user.user_metadata?.name || 
                    user.user_metadata?.fullname || 
                    user.user_metadata?.full_name || 
                    user.email?.split('@')[0] || 
                    'User'
    
    // Determine user_type (admin email gets admin, others get member)
    const isAdminEmail = user.email?.toLowerCase() === 'abajlo15@gmail.com'

    // Use admin client to check/create user record (bypasses RLS)
    // This is necessary because the session might not be fully established yet
    let adminClient
    let usingAdminClient = false
    try {
      adminClient = createAdminClient()
      usingAdminClient = true
      console.log('Using admin client for user creation')
    } catch (err) {
      console.error('Error creating admin client (will try regular client):', err)
      // Fallback to regular client if admin client not available
    }

    const clientToUse = adminClient || supabase

    // Check if user already exists in users table
    const { data: existingUser, error: checkError } = await clientToUse
      .from('users')
      .select('id, name, fullname')
      .eq('id', user.id)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      // PGRST116 = no rows returned, which is expected if user doesn't exist
      console.error('Error checking for existing user:', {
        message: checkError.message,
        code: checkError.code,
        details: checkError.details
      })
    }

    if (!existingUser) {
      // Check if username or email already exists (might cause duplicate key error)
      const { data: existingByName } = await clientToUse
        .from('users')
        .select('id, name')
        .eq('name', userName)
        .single()

      const { data: existingByEmail } = await clientToUse
        .from('users')
        .select('id, email')
        .eq('email', user.email)
        .single()

      if (existingByName && existingByName.id !== user.id) {
        // Username conflict - append user ID to make it unique
        const uniqueUserName = `${userName}_${user.id.substring(0, 8)}`
        console.warn(`Username conflict detected. Using unique username: ${uniqueUserName}`)
        
        const { error: syncError } = await clientToUse
          .from('users')
          .insert({
            id: user.id,
            fullname: userName,
            email: user.email || '',
            name: uniqueUserName,
            password: null,
            user_type: isAdminEmail ? 'admin' : 'member',
            credits: 1000,
          })

        if (syncError) {
          console.error('Error creating user (with unique username):', {
            message: syncError.message,
            code: syncError.code,
            details: syncError.details,
            hint: syncError.hint,
            usingAdminClient
          })
          return NextResponse.redirect(`${origin}/login?error=user_creation_failed&details=${encodeURIComponent(syncError.message)}`)
        }
        
        console.log('User record created with unique username:', user.id)
      } else if (existingByEmail && existingByEmail.id !== user.id) {
        // Email conflict - this shouldn't happen but handle it
        console.error('Email already exists for different user ID:', {
          existingId: existingByEmail.id,
          newId: user.id,
          email: user.email
        })
        return NextResponse.redirect(`${origin}/login?error=email_already_registered`)
      } else {
        // No conflicts, proceed with normal creation
        const { error: syncError } = await clientToUse
          .from('users')
          .insert({
            id: user.id,
            fullname: userName,
            email: user.email || '',
            name: userName,
            password: null,
            user_type: isAdminEmail ? 'admin' : 'member',
            credits: 1000,
          })

        if (syncError) {
          console.error('Error creating user in users table after email confirmation:', {
            message: syncError.message,
            code: syncError.code,
            details: syncError.details,
            hint: syncError.hint,
            usingAdminClient,
            userId: user.id,
            userName,
            email: user.email
          })
          // Still redirect but with error message
          return NextResponse.redirect(`${origin}/login?error=user_creation_failed&details=${encodeURIComponent(syncError.message)}`)
        }
        
        console.log('User record created in users table after email confirmation:', user.id)
      }
    } else {
      // User already exists, update if needed (sync metadata)
      const userName = user.user_metadata?.name || 
                      user.user_metadata?.fullname || 
                      user.user_metadata?.full_name || 
                      existingUser.name || 
                      user.email?.split('@')[0] || 
                      'User'
      
      // Only update if name changed
      if (existingUser.name !== userName || existingUser.fullname !== userName) {
        await supabase
          .from('users')
          .update({
            fullname: userName,
            email: user.email || '',
            name: userName,
          })
          .eq('id', user.id)
      }
    }

    // Redirect to login with success message
    return NextResponse.redirect(`${origin}${next}?confirmed=true`)
  }

  // Handle other confirmation methods (e.g., magic link)
  // Check if there's a code parameter (for OAuth or other flows)
  const code = requestUrl.searchParams.get('code')
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && data.user) {
      // Use admin client to check/create user record (bypasses RLS)
      let adminClient
      try {
        adminClient = createAdminClient()
      } catch (err) {
        console.error('Error creating admin client:', err)
        // Fallback to regular client if admin client not available
      }

      const clientToUse = adminClient || supabase

      // User confirmed via code exchange
      const { data: existingUser } = await clientToUse
        .from('users')
        .select('id')
        .eq('id', data.user.id)
        .single()

      if (!existingUser) {
        const userName = data.user.user_metadata?.name || 
                        data.user.user_metadata?.fullname || 
                        data.user.email?.split('@')[0] || 
                        'User'
        
        const isAdminEmail = data.user.email?.toLowerCase() === 'abajlo15@gmail.com'
        
        const { error: syncError } = await clientToUse
          .from('users')
          .insert({
            id: data.user.id,
            fullname: userName,
            email: data.user.email || '',
            name: userName,
            password: null,
            user_type: isAdminEmail ? 'admin' : 'member',
            credits: 1000,
          })

        if (syncError) {
          console.error('Error creating user in users table after code exchange:', syncError)
        } else {
          console.log('User record created in users table after code exchange:', data.user.id)
        }
      }
    }
  }

  // If there's an error or invalid token, redirect to login with error
  return NextResponse.redirect(`${origin}/login?error=invalid_token`)
}

