'use client'

import { addBook } from '@/app/actions/books'
import { BookPlus } from 'lucide-react'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function AddBookPage() {
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)
    
    const form = formRef.current || e.currentTarget
    if (!form) {
      setLoading(false)
      return
    }
    
    const formData = new FormData(form)
    const result = await addBook(formData)
    
    if (result.error) {
      setMessage(result.error)
      setIsError(true)
      setLoading(false)
    } else {
      setMessage('Book added successfully!')
      setIsError(false)
      setLoading(false)
      // Clear form
      if (formRef.current) {
        formRef.current.reset()
      }
      // Refresh after a moment
      setTimeout(() => {
        router.refresh()
        setMessage('')
      }, 2000)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Add Book</h1>
        <p className="text-gray-500">Add new books to the library</p>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${isError ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-green-50 border border-green-200 text-green-700'}`}>
          {message}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-2xl">
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Enter book title"
            />
          </div>

          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-2">
              Author
            </label>
            <input
              type="text"
              id="author"
              name="author"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Enter author name"
            />
          </div>

          <div>
            <label htmlFor="publisher" className="block text-sm font-medium text-gray-700 mb-2">
              Publisher
            </label>
            <input
              type="text"
              id="publisher"
              name="publisher"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Enter publisher name"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="animate-spin">⏳</span>
                Adding...
              </>
            ) : (
              <>
                <BookPlus className="w-5 h-5" />
                Add Book
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

