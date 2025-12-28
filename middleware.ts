/// <reference path="./types/env.d.ts" />
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Special handling for admin email - always allow access
    if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
      // Try to ensure user exists in users table, but don't block access
      const { data: userData } = await supabase
        .from('users')
        .select('user_type')
        .eq('id', user.id)
        .single()

      if (!userData) {
        // Try to create admin user, but don't wait or block
        void (async () => {
          try {
            await supabase
              .from('users')
              .insert({
                id: user.id,
                fullname: 'Admin',
                email: user.email,
                name: 'admin',
                password: 'admin',
                user_type: 'admin',
                credits: 1000,
              })
          } catch (err) {
            // Silently handle errors
          }
        })()
      } else if (userData.user_type !== 'admin') {
        // Update user_type in background
        void (async () => {
          try {
            await supabase
              .from('users')
              .update({ user_type: 'admin' })
              .eq('id', user.id)
          } catch (err) {
            // Silently handle errors
          }
        })()
      }
      // Allow admin email to access admin routes
      return response
    }

    // For other users, check user_type
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('user_type')
      .eq('id', user.id)
      .single()

    // If user doesn't exist in users table, redirect to login
    if (!userData && userError?.message.includes('No rows')) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    if (userData?.user_type !== 'admin') {
      return NextResponse.redirect(new URL('/member/books', request.url))
    }
  }

  // Protect member routes
  if (request.nextUrl.pathname.startsWith('/member')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Special handling for admin email
    if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
      const { data: userData } = await supabase
        .from('users')
        .select('user_type, id')
        .eq('id', user.id)
        .single()

      // If user doesn't exist, create admin user
      if (!userData) {
        await supabase
          .from('users')
          .insert({
            id: user.id,
            fullname: 'Admin',
            email: user.email,
            name: 'admin',
            password: 'admin',
            user_type: 'admin',
            credits: 1000,
          })
        return NextResponse.redirect(new URL('/admin/add-book', request.url))
      }

      // If user exists but not admin, update it
      if (userData.user_type !== 'admin') {
        await supabase
          .from('users')
          .update({ user_type: 'admin' })
          .eq('id', user.id)
        return NextResponse.redirect(new URL('/admin/add-book', request.url))
      }

      // User is admin, redirect to admin portal
      return NextResponse.redirect(new URL('/admin/add-book', request.url))
    }

    const { data: userData } = await supabase
      .from('users')
      .select('user_type')
      .eq('id', user.id)
      .single()

    if (userData?.user_type === 'admin') {
      return NextResponse.redirect(new URL('/admin/add-book', request.url))
    }
  }

  // Redirect authenticated users from root page to their portal
  if (request.nextUrl.pathname === '/' && user) {
    // Special handling for admin email
    if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
      return NextResponse.redirect(new URL('/admin/add-book', request.url))
    }

    // Check user type and redirect accordingly
    const { data: userData } = await supabase
      .from('users')
      .select('user_type')
      .eq('id', user.id)
      .single()

    if (userData?.user_type === 'admin') {
      return NextResponse.redirect(new URL('/admin/add-book', request.url))
    } else if (userData) {
      return NextResponse.redirect(new URL('/member/books', request.url))
    }
    // If user doesn't exist in users table, allow access to root (they'll be redirected to signup)
  }

  // Redirect logged-in users away from login and signup pages
  // BUT: Allow access to signup if user doesn't exist in users table
  if ((request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup') && user) {
    // Special handling for admin email
    if (user.email?.toLowerCase() === 'abajlo15@gmail.com') {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('user_type, id')
        .eq('id', user.id)
        .single()

      // If user doesn't exist, try to create admin user
      if (!userData) {
        // Try to create, but don't block if it fails (might be RLS issue)
        const { error: createError } = await supabase
          .from('users')
          .insert({
            id: user.id,
            fullname: 'Admin',
            email: user.email,
            name: 'admin',
            password: 'admin',
            user_type: 'admin',
            credits: 1000,
          })
        
        if (!createError) {
          return NextResponse.redirect(new URL('/admin/add-book', request.url))
        }
        // If creation fails, allow access to signup so user can see error
        return response
      }

      // If user exists but not admin, update it
      if (userData.user_type !== 'admin') {
        await supabase
          .from('users')
          .update({ user_type: 'admin' })
          .eq('id', user.id)
      }

      return NextResponse.redirect(new URL('/admin/add-book', request.url))
    }

    // For other users, check if they exist in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('user_type')
      .eq('id', user.id)
      .single()

    // If user doesn't exist in users table, allow access to signup
    if (!userData && (userError?.message.includes('No rows') || userError?.message.includes('not found'))) {
      // Allow access to signup page if user doesn't exist
      if (request.nextUrl.pathname === '/signup') {
        return response
      }
      // Redirect to signup if trying to access login
      if (request.nextUrl.pathname === '/login') {
        return NextResponse.redirect(new URL('/signup?error=account_not_found', request.url))
      }
    }

    // User exists in users table, redirect based on type
    if (userData?.user_type === 'admin') {
      return NextResponse.redirect(new URL('/admin/add-book', request.url))
    } else if (userData) {
      return NextResponse.redirect(new URL('/member/books', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

