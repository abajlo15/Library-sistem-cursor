import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getUserCredits } from '@/app/actions/credits'
import MemberHeader from '@/components/MemberHeader'

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Special handling for admin email
  if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
    const { data: userData } = await supabase
      .from('users')
      .select('user_type, id')
      .eq('id', user.id)
      .single()

    // If user doesn't exist, create admin user
    if (!userData) {
      await supabase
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
      redirect('/admin/add-book')
      return
    }

    // If user exists but not admin, update it
    if (userData.user_type !== 'admin') {
      await supabase
        .from('users')
        .update({ user_type: 'admin' })
        .eq('id', user.id)
      redirect('/admin/add-book')
      return
    }

    // User is admin, redirect
    redirect('/admin/add-book')
    return
  }

  const { data: userData } = await supabase
    .from('users')
    .select('user_type, name')
    .eq('id', user.id)
    .single()

  if (userData?.user_type === 'admin') {
    redirect('/admin/add-book')
  }

  const { credits } = await getUserCredits()

  return (
    <div className="min-h-screen bg-gray-50">
      <MemberHeader userName={userData?.name || 'User'} credits={credits} />
      <main className="p-8">
        {children}
      </main>
    </div>
  )
}

