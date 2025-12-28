'use client'

import { useState, useEffect } from 'react'
import { updateSettings, getSettings, type LibrarySettings } from '@/app/actions/settings'
import { useRouter } from 'next/navigation'

export default function SettingsForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [settings, setSettings] = useState<LibrarySettings>({
    rental_period_days: 7,
    credits_per_day: 14,
    default_member_credits: 1000,
  })

  useEffect(() => {
    async function loadSettings() {
      const result = await getSettings()
      if (result.data) {
        setSettings(result.data)
      } else if (result.error) {
        setError(result.error)
      }
      setLoading(false)
    }

    loadSettings()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)
    const result = await updateSettings(formData)

    if (result.error) {
      setError(result.error)
      setSaving(false)
    } else {
      setSuccess(true)
      setSaving(false)
      // Refresh the page to show updated values
      setTimeout(() => {
        router.refresh()
        setSuccess(false)
      }, 2000)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  const totalCreditsPerRental = settings.credits_per_day * settings.rental_period_days

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-2xl">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          Settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Library Configuration</h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="rental_period_days" className="block text-sm font-medium text-gray-700 mb-2">
                Rental Period (days)
              </label>
              <input
                type="number"
                id="rental_period_days"
                name="rental_period_days"
                min="1"
                required
                value={settings.rental_period_days}
                onChange={(e) => setSettings({ ...settings, rental_period_days: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="credits_per_day" className="block text-sm font-medium text-gray-700 mb-2">
                Credits per Day
              </label>
              <input
                type="number"
                id="credits_per_day"
                name="credits_per_day"
                min="1"
                required
                value={settings.credits_per_day}
                onChange={(e) => setSettings({ ...settings, credits_per_day: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700">Total Credits per Rental</p>
              <p className="text-sm text-gray-600 mt-1">
                {totalCreditsPerRental} credits ({settings.credits_per_day} × {settings.rental_period_days} days)
              </p>
              <p className="text-xs text-gray-500 mt-1">This is calculated automatically</p>
            </div>

            <div>
              <label htmlFor="default_member_credits" className="block text-sm font-medium text-gray-700 mb-2">
                Default Member Credits
              </label>
              <input
                type="number"
                id="default_member_credits"
                name="default_member_credits"
                min="0"
                required
                value={settings.default_member_credits}
                onChange={(e) => setSettings({ ...settings, default_member_credits: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">Credits given to new members when they register</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={saving}
            className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}

