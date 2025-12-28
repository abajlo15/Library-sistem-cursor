'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BookPlus, BarChart3, UserPlus, Users, Settings, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

const menuItems = [
  { href: '/admin/add-book', label: 'Add Book', icon: BookPlus },
  { href: '/admin/view-books', label: 'View Books', icon: BarChart3 },
  { href: '/admin/create-admin', label: 'Create Administrator', icon: UserPlus },
  { href: '/admin/view-members', label: 'View Members', icon: Users },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [adminName, setAdminName] = useState<string>('Admin')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAdminName() {
      const supabase = createClient()
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: userData } = await supabase
            .from('users')
            .select('name, fullname')
            .eq('id', user.id)
            .single()
          
          if (userData) {
            // Use fullname if available, otherwise use name
            setAdminName(userData.fullname || userData.name || 'Admin')
          }
        }
      } catch (error) {
        console.error('Error fetching admin name:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAdminName()
  }, [])

  const handleLogout = async () => {
    try {
      const supabase = createClient()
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
    <div className="w-64 bg-white h-screen border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-primary">Admin Panel</h1>
        <p className="text-sm text-gray-500 mt-1">Library Management</p>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="mb-3">
          <p className="text-xs text-gray-400 mb-1">Logged in as</p>
          <p className="text-sm font-medium text-gray-700">{loading ? 'Loading...' : adminName}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}

