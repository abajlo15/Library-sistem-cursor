'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, Lock, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { loginWithEmail } from '@/app/actions/auth'
import { createClient } from '@/lib/supabase/client'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  // Check for confirmation success or error in URL params
  useEffect(() => {
    if (searchParams.get('confirmed') === 'true') {
      setSuccess('Email confirmed successfully! You can now sign in.')
    }
    if (searchParams.get('error') === 'invalid_token') {
      setError('Invalid or expired confirmation link. Please try signing up again.')
    }
    if (searchParams.get('error') === 'user_creation_failed') {
      const details = searchParams.get('details')
      const errorMsg = details 
        ? `Failed to create account: ${decodeURIComponent(details)}. Please contact support or try signing up again.`
        : 'Failed to create account. Please contact support or try signing up again.'
      setError(errorMsg)
    }
    if (searchParams.get('error') === 'user_not_found') {
      setError('User not found after email confirmation. Please try signing up again.')
    }
    if (searchParams.get('error') === 'email_already_registered') {
      setError('This email is already registered. Please sign in instead.')
    }
    if (searchParams.get('password_reset') === 'success') {
      setSuccess('Password reset successful! You can now sign in with your new password.')
    }
  }, [searchParams])

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      setError('')
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
    } catch (error: any) {
      setError(error.message || 'Failed to sign in with Google')
    } finally {
      setLoading(false)
    }
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError('')
      
      if (!email || !password) {
        setError('Please enter both email and password')
        setLoading(false)
        return
      }
      
      const result = await loginWithEmail(email.trim(), password)
      
      if (result.error) {
        setError(result.error)
        setLoading(false)
        return
      }
      
      if (!result.data) {
        setError('Invalid email or password')
        setLoading(false)
        return
      }
      
      // Small delay to ensure session is set
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Check user type and redirect accordingly
      let userData = null
      let userError = null
      
      // Query user by ID
      const { data: userDataEmail, error: errorEmail } = await supabase
        .from('users')
        .select('user_type, email, id')
        .eq('id', result.data.user.id)
        .single()
      
      if (userDataEmail) {
        userData = userDataEmail
      } else {
        // If not found, try querying by email to find the user
        const { data: userByEmail, error: errorByEmail } = await supabase
          .from('users')
          .select('user_type, email, id')
          .eq('email', result.data.user.email)
          .single()
        
        if (userByEmail) {
          userData = userByEmail
          // Update the ID to match if it's different
          if (userByEmail.id !== result.data.user.id) {
            await supabase
              .from('users')
              .update({ id: result.data.user.id })
              .eq('id', userByEmail.id)
            userData.id = result.data.user.id
          }
        } else {
          userError = errorByEmail || errorEmail
        }
      }
      
      // If user is abajlo15@gmail.com, ensure they're admin
      if (result.data.user.email?.toLowerCase() === 'abajlo15@gmail.com') {
        // Create or update user record if it doesn't exist
        if (!userData) {
          // User doesn't exist in users table, create it
          const { error: createError } = await supabase
            .from('users')
            .insert({
              id: result.data.user.id,
              fullname: 'Admin',
              email: result.data.user.email,
              name: 'admin',
              password: 'admin',
              user_type: 'admin',
              credits: 1000,
            })
          
          if (!createError) {
            router.push('/admin/add-book')
            router.refresh()
            return
          }
        } else {
          // User exists, ensure user_type is admin
          if (userData.user_type !== 'admin') {
            await supabase
              .from('users')
              .update({ user_type: 'admin' })
              .eq('id', result.data.user.id)
          }
          router.push('/admin/add-book')
          router.refresh()
          return
        }
      }
      
      // For other users, check user_type
      if (userData?.user_type === 'admin') {
        router.push('/admin/add-book')
      } else {
        router.push('/member/books')
      }
      router.refresh()
    } catch (error: any) {
      console.error('Login error:', error)
      setError(error.message || 'An unexpected error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome back</h1>
        <p className="text-gray-500 mb-8">Enter your credentials to access your account</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-sm text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign in'}
            {!loading && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mt-4 w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-primary hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome back</h1>
          <p className="text-gray-500 mb-8">Loading...</p>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
