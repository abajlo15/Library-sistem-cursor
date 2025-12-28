import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import { resolve } from 'path'

// Load environment variables from .env.local
dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: Missing Supabase credentials in .env.local')
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)')
  process.exit(1)
}

// Create Supabase admin client
const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function runFixAdminLogin() {
  console.log('🔧 Running fix-admin-login.sql...\n')

  try {
    // Step 1: Check if admin user exists in users table
    console.log('Step 1: Checking if admin user exists in users table...')
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id, email, name, user_type, credits')
      .or('name.eq.admin,email.eq.abajlo15@gmail.com')
      .maybeSingle()

    if (checkError) {
      console.error('Error checking user:', checkError.message)
      throw checkError
    }

    if (existingUser) {
      console.log('✅ Found existing user:')
      console.log(JSON.stringify(existingUser, null, 2))
    } else {
      console.log('ℹ️  No existing user found')
    }

    // Step 2: Get the User ID from Supabase Auth
    console.log('\nStep 2: Getting User ID from Supabase Auth...')
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    
    if (authError) {
      console.error('Error fetching auth users:', authError.message)
      console.log('⚠️  Note: This requires SUPABASE_SERVICE_ROLE_KEY. Falling back to manual ID lookup.')
      console.log('Please get the User ID from Supabase Dashboard > Authentication > Users')
      console.log('Then update the SQL file and run it manually in Supabase SQL Editor.')
      return
    }

    const adminAuthUser = authUsers.users.find(
      user => user.email === 'abajlo15@gmail.com'
    )

    if (!adminAuthUser) {
      console.error('❌ Admin user not found in auth.users')
      console.log('Please create the user first:')
      console.log('1. Go to Supabase Dashboard > Authentication > Users > Add User')
      console.log('2. Email: abajlo15@gmail.com')
      console.log('3. Password: admin')
      console.log('4. Auto Confirm User: Yes')
      return
    }

    const userId = adminAuthUser.id
    console.log('✅ Found auth user ID:', userId)

    // Step 3: Insert or Update the admin user in users table
    console.log('\nStep 3: Inserting/Updating admin user in users table...')
    const { data: upsertedUser, error: upsertError } = await supabase
      .from('users')
      .upsert({
        id: userId,
        email: 'abajlo15@gmail.com',
        name: 'admin',
        user_type: 'admin',
        credits: 1000,
      }, {
        onConflict: 'id'
      })
      .select()
      .single()

    if (upsertError) {
      console.error('Error upserting user:', upsertError.message)
      throw upsertError
    }

    console.log('✅ User upserted successfully:')
    console.log(JSON.stringify(upsertedUser, null, 2))

    // Step 4: Verify the admin user is set up correctly
    console.log('\nStep 4: Verifying admin user setup...')
    const { data: verifiedUser, error: verifyError } = await supabase
      .from('users')
      .select('id, email, name, user_type, credits')
      .eq('name', 'admin')
      .single()

    if (verifyError) {
      console.error('Error verifying user:', verifyError.message)
      throw verifyError
    }

    console.log('✅ Verification successful:')
    console.log(JSON.stringify(verifiedUser, null, 2))

    console.log('\n🎉 Admin login fix completed successfully!')
    console.log('You can now login with:')
    console.log('  Name: admin')
    console.log('  Email: abajlo15@gmail.com')
    console.log('  Password: admin')

  } catch (error: any) {
    console.error('\n❌ Error:', error.message)
    console.error('\nPlease run the SQL manually in Supabase SQL Editor:')
    console.error('1. Open Supabase Dashboard > SQL Editor')
    console.error('2. Copy the contents of fix-admin-login.sql')
    console.error('3. Replace YOUR_USER_ID_HERE with the actual User ID')
    console.error('4. Run the queries')
    process.exit(1)
  }
}

runFixAdminLogin()

