'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

const RENTAL_DAYS = 7
const CREDITS_PER_DAY = 14
const TOTAL_CREDITS = RENTAL_DAYS * CREDITS_PER_DAY // 98 credits

export async function rentBook(bookId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Get user data with credits
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('credits, user_type')
    .eq('id', user.id)
    .single()

  if (userError || !userData) {
    return { error: 'User not found' }
  }

  if (userData.user_type !== 'member') {
    return { error: 'Only members can rent books' }
  }

  if (userData.credits < TOTAL_CREDITS) {
    return { error: `Insufficient credits. Need ${TOTAL_CREDITS} credits, have ${userData.credits}` }
  }

  // Check if book is available
  const { data: book, error: bookError } = await supabase
    .from('books')
    .select('isAvaiable')
    .eq('id', bookId)
    .single()

  if (bookError || !book) {
    return { error: 'Book not found' }
  }

  if (book.isAvaiable !== 'true') {
    return { error: 'Book is not available' }
  }

  // Check if book is already rented by ANY user (not just current user)
  const { data: existingRental, error: rentalCheckError } = await supabase
    .from('issue')
    .select('user_id')
    .eq('book_id', bookId)
    .is('returned_at', null)
    .single()

  if (rentalCheckError && rentalCheckError.code !== 'PGRST116') {
    // PGRST116 = no rows found, which is good (book is available)
    console.error('Error checking existing rental:', rentalCheckError)
  }

  if (existingRental) {
    return { error: 'This book is already rented by another user' }
  }

  // Check if current user already has this book rented (additional check)
  const { data: userRental } = await supabase
    .from('issue')
    .select('*')
    .eq('book_id', bookId)
    .eq('user_id', user.id)
    .is('returned_at', null)
    .single()

  if (userRental) {
    return { error: 'You already have this book rented' }
  }

  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + RENTAL_DAYS)

  // Start transaction-like operations
  // 1. Deduct credits
  const { error: creditError } = await supabase
    .from('users')
    .update({ credits: userData.credits - TOTAL_CREDITS })
    .eq('id', user.id)

  if (creditError) {
    return { error: 'Failed to deduct credits' }
  }

  // 2. Create issue record
  const { error: issueError } = await supabase
    .from('issue')
    .insert({
      book_id: bookId,
      user_id: user.id,
      issue_time: new Date().toISOString(),
      due_date: dueDate.toISOString(),
      renew_count: 0,
      returned_at: null,
    })

  if (issueError) {
    console.error('Error creating rental record:', {
      message: issueError.message,
      code: issueError.code,
      details: issueError.details,
      hint: issueError.hint
    })
    // Rollback credits
    await supabase
      .from('users')
      .update({ credits: userData.credits })
      .eq('id', user.id)
    
    // Check if it's a duplicate key error (book already rented)
    if (issueError.code === '23505' || issueError.message.includes('duplicate key')) {
      return { error: 'This book is already rented by another user' }
    }
    
    return { error: `Failed to create rental record: ${issueError.message}` }
  }

  // 3. Update book availability
  const { error: bookUpdateError } = await supabase
    .from('books')
    .update({ isAvaiable: 'false' })
    .eq('id', bookId)

  if (bookUpdateError) {
    // Rollback
    await supabase
      .from('users')
      .update({ credits: userData.credits })
      .eq('id', user.id)
    await supabase
      .from('issue')
      .delete()
      .eq('book_id', bookId)
      .eq('user_id', user.id)
    return { error: 'Failed to update book availability' }
  }

  revalidatePath('/member/books')
  return { success: true }
}

export async function returnBook(bookId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Find the active rental
  const { data: rental, error: rentalError } = await supabase
    .from('issue')
    .select('*')
    .eq('book_id', bookId)
    .eq('user_id', user.id)
    .is('returned_at', null)
    .single()

  if (rentalError || !rental) {
    return { error: 'No active rental found for this book' }
  }

  // Update issue record
  const { error: issueError } = await supabase
    .from('issue')
    .update({ returned_at: new Date().toISOString() })
    .eq('book_id', bookId)
    .eq('user_id', user.id)
    .is('returned_at', null)

  if (issueError) {
    return { error: 'Failed to return book' }
  }

  // Update book availability
  const { error: bookError } = await supabase
    .from('books')
    .update({ isAvaiable: 'true' })
    .eq('id', bookId)

  if (bookError) {
    return { error: 'Failed to update book availability' }
  }

  revalidatePath('/member/books')
  return { success: true }
}

export async function renewBook(bookId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Get user credits
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (userError || !userData) {
    return { error: 'User not found' }
  }

  if (userData.credits < TOTAL_CREDITS) {
    return { error: `Insufficient credits. Need ${TOTAL_CREDITS} credits, have ${userData.credits}` }
  }

  // Find the active rental
  const { data: rental, error: rentalError } = await supabase
    .from('issue')
    .select('*')
    .eq('book_id', bookId)
    .eq('user_id', user.id)
    .is('returned_at', null)
    .single()

  if (rentalError || !rental) {
    return { error: 'No active rental found for this book' }
  }

  // Calculate new due date
  const currentDueDate = new Date(rental.due_date || rental.dueDate)
  const newDueDate = new Date(currentDueDate)
  newDueDate.setDate(newDueDate.getDate() + RENTAL_DAYS)

  // Deduct credits
  const { error: creditError } = await supabase
    .from('users')
    .update({ credits: userData.credits - TOTAL_CREDITS })
    .eq('id', user.id)

  if (creditError) {
    return { error: 'Failed to deduct credits' }
  }

  // Update issue record
  const { error: issueError } = await supabase
    .from('issue')
    .update({
      due_date: newDueDate.toISOString(),
      renew_count: (rental.renew_count || 0) + 1,
    })
    .eq('book_id', bookId)
    .eq('user_id', user.id)
    .is('returned_at', null)

  if (issueError) {
    // Rollback credits
    await supabase
      .from('users')
      .update({ credits: userData.credits })
      .eq('id', user.id)
    return { error: 'Failed to renew book' }
  }

  revalidatePath('/member/books')
  return { success: true }
}

export async function getUserRentals() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { data: [], error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('issue')
    .select(`
      *,
      books (
        id,
        title,
        author,
        publisher,
        isAvaiable
      )
    `)
    .eq('user_id', user.id)
    .is('returned_at', null)
    .order('due_date')

  if (error) {
    return { data: [], error: error.message }
  }

  return { data: data || [], error: null }
}

