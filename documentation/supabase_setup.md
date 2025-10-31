# Supabase Setup Guide

This guide will help you set up the complete Supabase backend infrastructure for the Digital Signature Agreement Platform.

## Prerequisites

- A Supabase account (free tier is sufficient for development)
- Node.js and npm installed
- Git installed

## Step 1: Create a New Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign in with your GitHub account
4. Click "New Project"
5. Choose your organization
6. Enter project details:
   - **Name**: `digital-signature-platform`
   - **Database Password**: Generate a strong password and save it securely
   - **Region**: Choose the closest region to your users
7. Click "Create new project"
8. Wait for the project to be created (2-3 minutes)

## Step 2: Get Project Credentials

1. Go to **Project Settings** (gear icon in left sidebar)
2. Go to **API** section
3. Copy the following values:
   - **Project URL**: `https://your-project-id.supabase.co`
   - **anon public**: `eyJ...` (starts with `eyJ`)

## Step 3: Configure Environment Variables

1. Open the `.env` file in your project root
2. Replace the placeholder values with your actual Supabase credentials:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-actual-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here

# Development settings
VITE_DEV_MODE=true
VITE_ENABLE_DEBUG=false
```

## Step 4: Set Up Database Schema

### Option A: Using Supabase Dashboard (Recommended for quick setup)

1. Go to **SQL Editor** in the Supabase dashboard
2. Click "New query"
3. Copy and paste the contents of these migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_storage_setup.sql`
   - `supabase/migrations/004_functions_and_triggers.sql`
   - `supabase/migrations/005_seed_data.sql`

4. Run each migration file one by one by clicking "Run"

### Option B: Using Supabase CLI (Recommended for production)

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Link your project:
   ```bash
   supabase link --project-ref your-project-id
   ```

3. Push migrations:
   ```bash
   supabase db push
   ```

## Step 5: Configure Authentication

1. Go to **Authentication** → **Settings**
2. Under **Site URL**, add: `http://localhost:5173`
3. Under **Redirect URLs**, add:
   - `http://localhost:5173`
   - `http://localhost:5173/auth/callback`
4. Enable **Email** authentication provider (should be enabled by default)
5. Set **Confirm email** to **OFF** for development (enable this in production)

## Step 6: Set Up Storage Buckets

1. Go to **Storage** in the Supabase dashboard
2. Verify the following buckets were created:
   - `signatures` - For storing signature images
   - `documents` - For storing final PDF documents
   - `templates` - For storing template assets

3. Click on each bucket and verify the **Policies** are configured correctly

## Step 7: Configure Realtime

1. Go to **Database** → **Replication**
2. Under **Source**, enable replication for:
   - `documents` table
   - `chats` table
   - `notifications` table
   - `signatures` table

3. For each table, select **INSERT**, **UPDATE**, and **DELETE** operations

## Step 8: Test the Setup

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to `http://localhost:5173`

3. Test user registration:
   - Try to register as a new user
   - Check if the user appears in the **users** table

4. Test authentication:
   - Try to log in with the registered user
   - Check if authentication works correctly

## Step 9: Verify Database Functions

1. Go to **SQL Editor**
2. Test the database functions:

```sql
-- Test getting user stats
SELECT get_user_document_stats('00000000-0000-0000-0000-000000000002');

-- Test admin stats
SELECT get_admin_document_stats('00000000-0000-0000-0000-000000000001');

-- Test search documents
SELECT * FROM search_documents('agreement', '00000000-0000-0000-0000-000000000001');
```

## Step 10: Verify Row Level Security

1. Go to **Authentication** → **Users**
2. You should see sample users created from the seed data
3. Test RLS by trying to access data as different users

## Common Issues and Solutions

### Issue: "relation does not exist" errors
**Solution**: Make sure you ran all migration files in the correct order

### Issue: RLS policies blocking access
**Solution**: Check that you have the correct user role in the `users` table

### Issue: Storage upload failures
**Solution**: Verify the storage buckets exist and RLS policies are correctly configured

### Issue: Realtime subscriptions not working
**Solution**: Make sure replication is enabled for the correct tables

### Issue: CORS errors
**Solution**: Add your development URL to the CORS settings in Project Settings

## Production Checklist

Before deploying to production:

1. ✅ Enable email confirmation in Auth settings
2. ✅ Set up custom SMTP for email sending
3. ✅ Configure proper CORS origins
4. ✅ Enable database backups
5. ✅ Set up monitoring and logging
6. ✅ Update environment variables with production values
7. ✅ Test all functionality thoroughly
8. ✅ Review and tighten RLS policies if needed

## Database Schema Overview

### Core Tables
- **users**: User accounts and profiles
- **templates**: Document templates with merge fields
- **documents**: Document instances and workflow
- **chats**: Real-time messaging between admin and user
- **signatures**: Digital signature records
- **audit_logs**: Comprehensive activity tracking
- **notifications**: User notifications system

### Storage Buckets
- **signatures**: User signature images (PNG/WebP)
- **documents**: Final PDF documents
- **templates**: Template assets and resources

### Key Features
- ✅ Row Level Security (RLS) for data protection
- ✅ Real-time subscriptions for live updates
- ✅ Database functions for complex operations
- ✅ Triggers for automated workflows
- ✅ Comprehensive audit logging
- ✅ File storage with security policies

## Next Steps

After completing the Supabase setup:

1. ✅ Complete Task 1: Supabase Backend Setup
2. 🔄 Move to Task 2: Authentication System and Role-Based Access Control
3. 📋 Continue with remaining tasks as outlined in the project plan

## Support

If you encounter issues:

1. Check the Supabase documentation: [supabase.com/docs](https://supabase.com/docs)
2. Review the error logs in Supabase dashboard
3. Check the browser console for detailed error messages
4. Verify all migration files were executed successfully

For additional help with this specific project, refer to the project documentation in the `/documentation` folder.