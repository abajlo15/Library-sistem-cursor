import AdminSidebar from '@/components/AdminSidebar'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Quick check: if admin email, allow access immediately (optimize for speed)
  if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
    // For admin email, allow access immediately without blocking
    // Update user record in background (fire and forget)
    void (async () => {
      try {
        const { data: userData } = await supabase
          .from('users')
          .select('user_type')
          .eq('id', user.id)
          .single()

        if (!userData || userData.user_type !== 'admin') {
          await supabase
            .from('users')
            .upsert({
              id: user.id,
              fullname: 'Admin',
              email: user.email,
              name: 'admin',
              password: 'admin',
              user_type: 'admin',
              credits: 1000,
            })
        }
      } catch (err) {
        // Silently handle errors in background
        console.error('Background user update error:', err)
      }
    })()
    // Allow access immediately - don't wait for database operations
    // Don't redirect, just allow access
  } else {
    // For other users, check user_type normally
    try {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('user_type')
        .eq('id', user.id)
        .single()

      // If query fails or user doesn't exist, redirect to login
      if (!userData) {
        if (userError?.message.includes('No rows')) {
          redirect('/login')
          return
        }
        // If it's an RLS error or other error, still redirect to login
        redirect('/login')
        return
      }

      if (userData?.user_type !== 'admin') {
        redirect('/member/books')
        return
      }
    } catch (error) {
      // If any error, redirect to login
      console.error('Error checking user in admin layout:', error)
      redirect('/login')
      return
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

