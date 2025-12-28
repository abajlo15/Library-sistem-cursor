'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addCredits(userId: string, amount: number) {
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

  if (amount <= 0) {
    return { error: 'Amount must be positive' }
  }

  // Get current credits
  const { data: targetUser, error: targetError } = await supabase
    .from('users')
    .select('credits')
    .eq('id', userId)
    .single()

  if (targetError || !targetUser) {
    return { error: 'User not found' }
  }

  // Update credits
  const { error: updateError } = await supabase
    .from('users')
    .update({ credits: (targetUser.credits || 0) + amount })
    .eq('id', userId)

  if (updateError) {
    return { error: updateError.message }
  }

  revalidatePath('/admin/view-members')
  return { success: true }
}

export async function getUserCredits() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { credits: 0, error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('users')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (error) {
    return { credits: 0, error: error.message }
  }

  return { credits: data?.credits || 0, error: null }
}

