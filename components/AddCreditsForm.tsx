'use client'

import { addCredits } from '@/app/actions/credits'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'

export default function AddCreditsForm({ userId, currentCredits }: { userId: string; currentCredits: number }) {
  const [showForm, setShowForm] = useState(false)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const creditsAmount = parseInt(amount)
    if (isNaN(creditsAmount) || creditsAmount <= 0) {
      alert('Please enter a valid positive number')
      return
    }

    setLoading(true)
    const result = await addCredits(userId, creditsAmount)
    if (result.error) {
      alert(result.error)
    } else {
      setAmount('')
      setShowForm(false)
      router.refresh()
    }
    setLoading(false)
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="text-primary hover:text-primary-dark font-medium text-sm flex items-center gap-1"
      >
        <Plus className="w-4 h-4" />
        Add Credits
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Amount"
        min="1"
        required
        className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-primary-dark disabled:opacity-50"
      >
        {loading ? '...' : 'Add'}
      </button>
      <button
        type="button"
        onClick={() => {
          setShowForm(false)
          setAmount('')
        }}
        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
      >
        Cancel
      </button>
    </form>
  )
}

