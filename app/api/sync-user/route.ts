import { syncUserToDatabase } from '@/lib/supabase/user-sync'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { userId, email, name } = await request.json()
    
    if (!userId || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const result = await syncUserToDatabase(userId, email, name)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to sync user' },
      { status: 500 }
    )
  }
}

