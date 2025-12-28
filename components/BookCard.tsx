'use client'

import { rentBook, returnBook, renewBook } from '@/app/actions/rentals'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Book, RotateCcw } from 'lucide-react'

interface BookCardProps {
  book: {
    id: string
    title: string
    author: string
    publisher: string
    isAvaiable: string
  }
  userRental?: {
    dueDate: string
    renew_count: number
  } | null
  isRentedByOther?: boolean
}

export default function BookCard({ book, userRental, isRentedByOther = false }: BookCardProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleRent = async () => {
    if (isRentedByOther) {
      setError('This book is already rented by another user')
      return
    }
    
    setLoading(true)
    setError('')
    const result = await rentBook(book.id)
    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }
    setLoading(false)
  }

  const handleReturn = async () => {
    if (!confirm('Are you sure you want to return this book?')) {
      return
    }
    setLoading(true)
    setError('')
    const result = await returnBook(book.id)
    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }
    setLoading(false)
  }

  const handleRenew = async () => {
    setLoading(true)
    setError('')
    const result = await renewBook(book.id)
    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }
    setLoading(false)
  }

  const isRentedByUser = userRental !== null && userRental !== undefined
  const isAvailable = book.isAvaiable === 'true' && !isRentedByUser && !isRentedByOther
  const isUnavailable = book.isAvaiable !== 'true' || isRentedByOther

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <Book className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{book.title}</h3>
          <p className="text-sm text-gray-500">{book.author}</p>
        </div>
      </div>

      <div className="mb-4">
        {isRentedByUser ? (
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
              Rented by you
            </span>
            {userRental && (
              <p className="text-sm text-gray-600">
                Due: {formatDate(userRental.dueDate)}
              </p>
            )}
          </div>
        ) : isRentedByOther ? (
          <span className="inline-block px-3 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded-full">
            Rented by another user
          </span>
        ) : isAvailable ? (
          <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
            Available
          </span>
        ) : (
          <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
            Unavailable
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 p-2 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        {isRentedByUser ? (
          <>
            <button
              onClick={handleReturn}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Return
            </button>
            <button
              onClick={handleRenew}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Renew
            </button>
          </>
        ) : isRentedByOther ? (
          <button
            disabled
            className="w-full px-4 py-2 bg-gray-200 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed"
          >
            Already Rented
          </button>
        ) : isAvailable ? (
          <button
            onClick={handleRent}
            disabled={loading}
            className="w-full px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Rent Book'}
          </button>
        ) : (
          <button
            disabled
            className="w-full px-4 py-2 bg-gray-200 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed"
          >
            Not Available
          </button>
        )}
      </div>
    </div>
  )
}

