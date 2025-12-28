import { initializeAdminUser } from '@/app/actions/admin-init'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const result = await initializeAdminUser()
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      message: result.message 
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to initialize admin user' },
      { status: 500 }
    )
  }
}

