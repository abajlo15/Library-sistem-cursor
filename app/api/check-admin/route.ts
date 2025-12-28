import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * Diagnostic endpoint to check admin user status
 * GET /api/check-admin?email=abajlo15@gmail.com
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email') || 'abajlo15@gmail.com'
    
    const supabase = await createClient()
    
    const results: any = {
      email,
      timestamp: new Date().toISOString(),
    }

    // Check 1: Supabase Auth
    try {
      // Try to get user by email (requires admin client, so we'll check users table instead)
      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
      
      if (authError) {
        results.authCheck = {
          status: 'error',
          message: 'Cannot check auth users (requires service role key)',
          error: authError.message
        }
      } else {
        const adminUser = authUsers?.users?.find((u: any) => u.email === email)
        results.authCheck = {
          status: adminUser ? 'found' : 'not_found',
          user: adminUser ? {
            id: adminUser.id,
            email: adminUser.email,
            emailConfirmed: !!adminUser.email_confirmed_at,
            createdAt: adminUser.created_at
          } : null
        }
      }
    } catch (e: any) {
      results.authCheck = {
        status: 'error',
        message: 'Cannot access auth admin API',
        error: e.message
      }
    }

    // Check 2: Users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, name, user_type, credits')
      .or(`email.eq.${email},name.eq.admin`)
      .maybeSingle()

    results.usersTableCheck = {
      status: userData ? 'found' : 'not_found',
      data: userData,
      error: userError?.message
    }

    // Check 3: Try to sign in (test credentials)
    const testPassword = searchParams.get('password') || 'admin'
    if (testPassword) {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: testPassword,
      })

      results.signInTest = {
        status: signInError ? 'failed' : 'success',
        error: signInError?.message,
        userAuthenticated: !!signInData?.user,
        emailConfirmed: !!signInData?.user?.email_confirmed_at
      }

      // Sign out after test
      if (signInData) {
        await supabase.auth.signOut()
      }
    }

    return NextResponse.json(results, { status: 200 })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to check admin status' },
      { status: 500 }
    )
  }
}

