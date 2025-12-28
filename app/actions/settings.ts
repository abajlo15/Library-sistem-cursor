'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface LibrarySettings {
  rental_period_days: number
  credits_per_day: number
  default_member_credits: number
}

export async function getSettings() {
  const supabase = await createClient()
  
  // Verify user is authenticated and is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated', data: null }
  }

  // Check if user is admin - allow admin email even if user_type check fails
  const isAdminEmail = user.email?.toLowerCase() === 'abajlo15@gmail.com'
  
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  // Allow admin email or users with admin user_type
  if (!isAdminEmail && userData?.user_type !== 'admin') {
    return { error: 'Unauthorized', data: null }
  }

  // Get settings
  const { data, error } = await supabase
    .from('settings')
    .select('rental_period_days, credits_per_day, default_member_credits')
    .eq('id', 1)
    .single()

  if (error) {
    // If settings table doesn't exist or no row, return defaults
    if (error.code === 'PGRST116' || error.code === '42P01') {
      return {
        data: {
          rental_period_days: 7,
          credits_per_day: 14,
          default_member_credits: 1000,
        },
        error: null,
      }
    }
    return { error: error.message, data: null }
  }

  return { data, error: null }
}

export async function updateSettings(formData: FormData) {
  const supabase = await createClient()
  
  // Verify user is authenticated and is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if user is admin - allow admin email even if user_type check fails
  const isAdminEmail = user.email?.toLowerCase() === 'abajlo15@gmail.com'
  
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  // Allow admin email or users with admin user_type
  if (!isAdminEmail && userData?.user_type !== 'admin') {
    return { error: 'Unauthorized' }
  }

  const rental_period_days = parseInt(formData.get('rental_period_days') as string)
  const credits_per_day = parseInt(formData.get('credits_per_day') as string)
  const default_member_credits = parseInt(formData.get('default_member_credits') as string)

  // Validation
  if (isNaN(rental_period_days) || rental_period_days < 1) {
    return { error: 'Rental period must be at least 1 day' }
  }

  if (isNaN(credits_per_day) || credits_per_day < 1) {
    return { error: 'Credits per day must be at least 1' }
  }

  if (isNaN(default_member_credits) || default_member_credits < 0) {
    return { error: 'Default member credits cannot be negative' }
  }

  // Update settings
  const { error: updateError } = await supabase
    .from('settings')
    .update({
      rental_period_days,
      credits_per_day,
      default_member_credits,
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1)

  if (updateError) {
    // If settings table doesn't exist, create it with these values
    if (updateError.code === 'PGRST116' || updateError.code === '42P01') {
      const { error: insertError } = await supabase
        .from('settings')
        .insert({
          id: 1,
          rental_period_days,
          credits_per_day,
          default_member_credits,
          updated_at: new Date().toISOString(),
        })

      if (insertError) {
        return { error: insertError.message }
      }
    } else {
      return { error: updateError.message }
    }
  }

  revalidatePath('/admin/settings')
  return { success: true }
}

