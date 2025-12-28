import { createClient } from './server'

export async function syncUserToDatabase(userId: string, email: string, name: string) {
  const supabase = await createClient()

  // Get current user to extract metadata
  const { data: { user } } = await supabase.auth.getUser()
  const fullname = name || user?.user_metadata?.fullname || user?.user_metadata?.name || user?.user_metadata?.full_name || email.split('@')[0]
  const username = user?.user_metadata?.username || email.split('@')[0]

  // Check if user already exists in users table
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .single()

  if (existingUser) {
    // User exists, update if needed
    await supabase
      .from('users')
      .update({
        email: email,
        fullname: fullname,
        name: username, // username goes to 'name' column
      })
      .eq('id', userId)
    return { success: true, isNew: false }
  }

  // User doesn't exist, create new record
  // Default to 'member' type, admin can change later
  const { error } = await supabase
    .from('users')
    .insert({
      id: userId,
      fullname: fullname,
      email: email,
      name: username, // username goes to 'name' column
      user_type: 'member', // not 'user'
      credits: 1000,
    })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, isNew: true }
}

