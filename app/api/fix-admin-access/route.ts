import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * Diagnostic and fix endpoint for admin access
 * GET /api/fix-admin-access
 * This will check the current user and fix their admin status if needed
 */
export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    
    // Get current authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { 
          error: 'Not authenticated',
          message: 'Please sign in first, then visit this endpoint again'
        },
        { status: 401 }
      )
    }

    const results: any = {
      userId: user.id,
      userEmail: user.email,
      timestamp: new Date().toISOString(),
    }

    // Check if user exists in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, name, user_type, credits')
      .eq('id', user.id)
      .single()

    results.userInTable = !!userData
    results.userData = userData
    results.userError = userError?.message

    // If user doesn't exist in table, create them
    if (!userData && !userError?.message.includes('No rows')) {
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          email: user.email || '',
          name: user.email?.split('@')[0] || 'user',
          user_type: 'admin', // Set as admin
          credits: 1000,
        })
        .select()
        .single()

      results.action = 'created_user'
      results.newUser = newUser
      results.insertError = insertError?.message
    } 
    // If user exists but user_type is not admin, update it
    else if (userData && userData.user_type !== 'admin') {
      const { data: updatedUser, error: updateError } = await supabase
        .from('users')
        .update({ user_type: 'admin' })
        .eq('id', user.id)
        .select()
        .single()

      results.action = 'updated_user_type'
      results.updatedUser = updatedUser
      results.updateError = updateError?.message
    } else {
      results.action = 'no_action_needed'
      results.message = 'User already has admin access'
    }

    // Final check
    const { data: finalUserData } = await supabase
      .from('users')
      .select('id, email, name, user_type, credits')
      .eq('id', user.id)
      .single()

    results.finalStatus = {
      hasAccess: finalUserData?.user_type === 'admin',
      userType: finalUserData?.user_type
    }

    return NextResponse.json(results, { status: 200 })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fix admin access' },
      { status: 500 }
    )
  }
}

