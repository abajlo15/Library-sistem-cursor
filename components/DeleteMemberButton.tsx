'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deleteMember } from '@/app/actions/members'
import { useRouter } from 'next/navigation'

export default function DeleteMemberButton({ userId, userName }: { userId: string; userName: string }) {
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!showConfirm) {
      setShowConfirm(true)
      return
    }

    try {
      setLoading(true)
      const result = await deleteMember(userId)
      
      if (result.error) {
        alert(`Error: ${result.error}`)
        setShowConfirm(false)
        setLoading(false)
      } else if (result.success) {
        // Show success message briefly, then refresh
        alert('Member deleted successfully!')
        // Force a full page reload to ensure the list updates
        window.location.reload()
      } else {
        // Unexpected response
        alert('Delete completed but received unexpected response')
        window.location.reload()
      }
    } catch (error: any) {
      console.error('Delete member error:', error)
      alert(`Failed to delete member: ${error.message || 'Unknown error'}`)
      setShowConfirm(false)
      setLoading(false)
    }
  }

  if (showConfirm) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-600">Delete {userName}?</span>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? 'Deleting...' : 'Yes'}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          disabled={loading}
          className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
      title="Delete member"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  )
}

