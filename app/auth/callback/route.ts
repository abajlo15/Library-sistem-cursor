import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && data.user) {
      // Google OAuth is treated as registration - auto-create user if doesn't exist
      // Use admin client to bypass RLS when creating user
      const adminClient = createAdminClient()
      
      // Check if user exists first
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', data.user.id)
        .single()

      if (!existingUser) {
        // User doesn't exist, create them (OAuth = registration)
        const userName = data.user.user_metadata?.full_name || 
                        data.user.user_metadata?.name || 
                        data.user.email?.split('@')[0] || 
                        'User'
        
        const isAdminEmail = data.user.email?.toLowerCase() === 'abajlo15@gmail.com'
        
        // Use admin client to bypass RLS
        const { error: createError } = await adminClient
          .from('users')
          .insert({
            id: data.user.id,
            fullname: userName,
            email: data.user.email || '',
            name: userName,
            password: null, // OAuth users don't have password in database
            user_type: isAdminEmail ? 'admin' : 'member',
            credits: 1000,
          })

        if (createError) {
          console.error('Error creating user from OAuth:', {
            message: createError.message,
            code: createError.code,
            details: createError.details,
            hint: createError.hint
          })
          
          // If it's a duplicate key error (username conflict), try with unique username
          if (createError.code === '23505' && createError.message.includes('name')) {
            const uniqueUserName = `${userName}_${data.user.id.substring(0, 8)}`
            const { error: retryError } = await adminClient
              .from('users')
              .insert({
                id: data.user.id,
                fullname: userName,
                email: data.user.email || '',
                name: uniqueUserName,
                password: null,
                user_type: isAdminEmail ? 'admin' : 'member',
                credits: 1000,
              })
            
            if (retryError) {
              console.error('Error creating user with unique username:', retryError)
              return NextResponse.redirect(`${origin}/login?error=user_creation_failed&details=${encodeURIComponent(retryError.message)}`)
            } else {
              console.log('User created from OAuth with unique username:', data.user.id)
            }
          } else {
            // Other errors - redirect to login with error
            return NextResponse.redirect(`${origin}/login?error=user_creation_failed&details=${encodeURIComponent(createError.message)}`)
          }
        } else {
          console.log('User created from OAuth:', data.user.id)
        }
      } else {
        // User exists, update if needed (use admin client for updates too)
        const userName = data.user.user_metadata?.full_name || 
                        data.user.user_metadata?.name || 
                        data.user.email?.split('@')[0] || 
                        'User'
        
        await adminClient
          .from('users')
          .update({
            email: data.user.email || '',
            fullname: userName,
            name: userName,
          })
          .eq('id', data.user.id)
      }
    } else if (error) {
      console.error('Error exchanging code for session:', error)
      return NextResponse.redirect(`${origin}/login?error=oauth_failed&details=${encodeURIComponent(error.message)}`)
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(`${origin}/`)
}

