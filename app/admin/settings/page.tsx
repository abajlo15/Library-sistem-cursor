import SettingsForm from '@/components/SettingsForm'

export default function SettingsPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
        <p className="text-gray-500">Configure library settings</p>
      </div>

      <SettingsForm />
    </div>
  )
}

