'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

export default function MemberHeader({ userName, credits }: { userName: string; credits: number }) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Logout error:', error)
        // Still redirect even if there's an error
      }
      
      // Force a full page reload to clear all state
      window.location.href = '/login'
    } catch (error) {
      console.error('Logout failed:', error)
      // Force redirect even on error
      window.location.href = '/login'
    }
  }

  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">Library Portal</h1>
          <p className="text-sm text-gray-500">Browse and manage your books</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">{userName}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-gray-500">Credits:</span>
              <span className="px-3 py-1 bg-primary text-white rounded-full text-sm font-semibold">
                {credits}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Logout"
          >
            <ArrowRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  )
}

