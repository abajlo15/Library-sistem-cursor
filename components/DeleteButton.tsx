'use client'

import { deleteBook } from '@/app/actions/books'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DeleteButton({ bookId }: { bookId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this book?')) {
      return
    }

    setLoading(true)
    const result = await deleteBook(bookId)
    if (result.error) {
      alert(result.error)
    } else {
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-red-600 hover:text-red-800 disabled:opacity-50"
    >
      <Trash2 className="w-5 h-5" />
    </button>
  )
}

