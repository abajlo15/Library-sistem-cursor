import { getBooks } from '@/app/actions/books'
import { getUserRentals } from '@/app/actions/rentals'
import BookCard from '@/components/BookCard'
import { createClient } from '@/lib/supabase/server'

export default async function BooksPage() {
  const { data: books, error: booksError } = await getBooks()
  const { data: rentals, error: rentalsError } = await getUserRentals()

  // Get all active rentals to check which books are rented by anyone
  const supabase = await createClient()
  const { data: allActiveRentals, error: allRentalsError } = await supabase
    .from('issue')
    .select('book_id, user_id')
    .is('returned_at', null)

  // Create a set of book IDs that are currently rented by anyone
  const rentedBookIds = new Set<string>()
  // Create a map of book IDs to user IDs to know who rented what
  const bookToRenterMap = new Map<string, string>()
  
  if (allActiveRentals && allActiveRentals.length > 0) {
    allActiveRentals.forEach((rental: any) => {
      // Use snake_case column names (Supabase maps camelCase to snake_case)
      const bookId = rental.book_id
      const userId = rental.user_id
      if (bookId) {
        const bookIdStr = String(bookId)
        rentedBookIds.add(bookIdStr)
        if (userId) {
          bookToRenterMap.set(bookIdStr, String(userId))
        }
      }
    })
  }
  
  // Debug: Log rented books (remove in production)
  if (allRentalsError) {
    console.error('Error fetching active rentals:', allRentalsError)
  }

  // Get current user ID for comparison
  const { data: { user } } = await supabase.auth.getUser()
  const currentUserId = user?.id

  // Create a map of book IDs to rentals for quick lookup (for current user's rentals)
  const rentalMap = new Map<string, any>()
  if (rentals && rentals.length > 0) {
    rentals.forEach((rental: any) => {
      const bookId = String(rental.book_id || rental.bookID || '')
      if (bookId) {
        rentalMap.set(bookId, {
          dueDate: rental.due_date || rental.dueDate, // Handle both snake_case and camelCase
          renew_count: rental.renew_count,
        })
      }
    })
  }

  // Filter out books that are rented by other users (but keep books rented by current user)
  const availableBooks = books?.filter((book: any) => {
    const bookId = String(book.id)
    const isRentedByCurrentUser = rentalMap.has(bookId)
    const renterId = bookToRenterMap.get(bookId)
    const isRentedByOtherUser = rentedBookIds.has(bookId) && 
                                 renterId && 
                                 renterId !== currentUserId && 
                                 !isRentedByCurrentUser
    
    // Show book if:
    // 1. It's not rented by anyone (available), OR
    // 2. It's rented by the current user (so they can return/renew it)
    // Don't show books rented by other users
    if (isRentedByOtherUser) {
      return false
    }
    return true
  }) || []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Available Books</h1>
        <p className="text-gray-500">Browse our collection and rent books</p>
      </div>

      {(booksError || rentalsError) && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {booksError || rentalsError}
        </div>
      )}

      {availableBooks && availableBooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableBooks.map((book: any) => {
            const bookId = String(book.id)
            const isRentedByCurrentUser = rentalMap.has(bookId)
            const renterId = bookToRenterMap.get(bookId)
            const isRentedByOther: boolean = Boolean(
              rentedBookIds.has(bookId) && 
              renterId && 
              renterId !== currentUserId && 
              !isRentedByCurrentUser
            )
            
            return (
              <BookCard
                key={book.id}
                book={book}
                userRental={rentalMap.get(bookId) || null}
                isRentedByOther={isRentedByOther}
              />
            )
          })}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">No books available at the moment.</p>
        </div>
      )}
    </div>
  )
}

