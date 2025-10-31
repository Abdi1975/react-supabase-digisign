# Authentication System Setup and Testing Guide

This guide covers the complete authentication system implementation for the Digital Signature Agreement Platform.

## Overview

The authentication system includes:

✅ **Complete authentication flow** with email/password
✅ **Role-based access control** (Admin/User roles)
✅ **Protected routes** with role restrictions
✅ **JWT token handling** with automatic refresh
✅ **Form validation** using React Hook Form + Zod
✅ **Error handling** with custom error classes
✅ **Responsive design** using Tailwind CSS and shadcn/ui
✅ **Real-time auth state** management
✅ **Password reset** functionality
✅ **Profile management** capabilities

## Features Implemented

### 1. Authentication Context (`src/contexts/AuthContext.tsx`)
- Manages user authentication state
- Handles Supabase auth integration
- Provides role-based access control
- Automatic token refresh
- Real-time auth state updates

### 2. Protected Routes (`src/components/auth/ProtectedRoute.tsx`)
- Role-based route protection
- Loading states and error boundaries
- Custom fallback components
- HOCs for easier route protection

### 3. Authentication Forms
- **Login Form** (`src/components/auth/LoginForm.tsx`)
- **Register Form** (`src/components/auth/RegisterForm.tsx`)
- **Forgot Password Form** (`src/components/auth/ForgotPasswordForm.tsx`)

### 4. Layout Component (`src/components/layout/Layout.tsx`)
- Role-based navigation
- Responsive sidebar
- User menu with profile info
- Notification system (ready for implementation)

### 5. Type Safety (`src/types/database.ts`)
- Complete TypeScript definitions
- Database schema types
- Form validation types
- API response types

### 6. Validation System (`src/lib/validation.ts`)
- Zod schemas for all forms
- Custom validation functions
- File validation utilities
- HTML template validation

### 7. Error Handling (`src/lib/errors.ts`)
- Custom error classes
- Supabase error handling
- Error logging utilities
- User-friendly error messages

### 8. Authentication Hooks (`src/hooks/useAuth.ts`)
- Enhanced auth utilities
- Permission checking
- Route access control
- User display helpers

## Route Structure

### Public Routes
- `/login` - Login page
- `/register` - Registration page
- `/forgot-password` - Password reset

### Protected Routes (All Authenticated Users)
- `/dashboard` - Main dashboard
- `/templates` - View templates
- `/settings` - Account settings

### Admin-Only Routes
- `/documents/*` - Document management
- `/users` - User management

### User-Only Routes
- `/my-documents/*` - Personal documents

### Error Routes
- `/unauthorized` - Access denied page
- `/404` - Not found page

## Testing the Authentication System

### 1. Setup Supabase
Follow the `supabase_setup.md` guide to configure your Supabase project.

### 2. Environment Configuration
Update your `.env` file with actual Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Test Registration
1. Navigate to `http://localhost:5173/register`
2. Fill in the registration form:
   - Email: test@example.com
   - Name: Test User
   - Role: User (or Admin)
   - Password: TestPass123
3. Submit the form
4. Check email verification (if enabled)

### 5. Test Login
1. Navigate to `http://localhost:5173/login`
2. Enter the credentials you just created
3. Verify successful login and redirect to dashboard

### 6. Test Role-Based Access
1. Login as Admin user:
   - Should access all routes including `/documents` and `/users`
2. Login as Regular user:
   - Should access `/dashboard`, `/templates`, `/my-documents`
   - Should be redirected from `/documents` and `/users`

### 7. Test Protected Routes
1. Try accessing protected routes without authentication
2. Verify redirect to login page
3. After login, verify access based on role

### 8. Test Password Reset
1. Navigate to `/forgot-password`
2. Enter email address
3. Check email for reset link
4. Follow link to reset password

## Database Integration

### User Profile Management
The system automatically creates user profiles in the `users` table when users register:

```sql
-- Check user profiles
SELECT * FROM users;
```

### Session Management
Supabase handles session tokens automatically:
- JWT tokens are stored in localStorage
- Tokens refresh automatically
- Session persists across browser reloads

### Role Enforcement
Row Level Security (RLS) policies enforce data access:
- Admins can only access their own documents
- Users can only access documents assigned to them

## Security Features

### 1. Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

### 2. Session Security
- Automatic token refresh
- Secure token storage
- Session timeout handling

### 3. Route Protection
- Server-side RLS policies
- Client-side route guards
- Role-based access control

### 4. Input Validation
- Zod schema validation
- XSS protection
- SQL injection prevention

## Customization

### Adding New Roles
1. Update `UserRole` type in `src/types/database.ts`
2. Update RLS policies in Supabase
3. Update role checks in components
4. Add role-specific routes

### Custom Validation Rules
Add new validation schemas in `src/lib/validation.ts`:
```typescript
export const customSchema = z.object({
  field: z.string().min(1, 'Required')
})
```

### Custom Error Messages
Update error messages in `src/lib/errors.ts`:
```typescript
export const ERROR_MESSAGES = {
  CUSTOM_ERROR: 'Your custom error message'
}
```

## Troubleshooting

### Common Issues

1. **"Authentication required" error**
   - Check if Supabase credentials are correct
   - Verify user is logged in
   - Check RLS policies

2. **"Access denied" error**
   - Verify user role in database
   - Check role-based route protection
   - Review RLS policies

3. **Login redirect loop**
   - Check authentication state
   - Verify route protection logic
   - Check browser console for errors

4. **Password reset not working**
   - Verify email configuration in Supabase
   - Check spam folder
   - Ensure email auth is enabled

### Debug Mode
Enable debug mode in `.env`:
```env
VITE_ENABLE_DEBUG=true
```

### Console Logging
Check browser console for:
- Auth state changes
- API errors
- Route navigation logs

## Next Steps

After completing authentication setup:

1. ✅ **Task 1**: Supabase Backend Setup
2. ✅ **Task 2**: Authentication System (Complete)
3. 🔄 **Task 3**: Admin Dashboard and Template Management
4. 📋 **Task 4**: Document Workflow and Digital Signature System
5. 📋 **Task 5**: Real-time Chat System and PDF Generation

## Performance Considerations

### Optimization Tips
1. Use React.memo for auth components
2. Implement loading states properly
3. Cache user permissions
4. Lazy load protected routes

### Monitoring
- Monitor auth state changes
- Track login/logout events
- Monitor route access attempts
- Log authentication errors

## Security Best Practices

1. **Never expose sensitive data** in client-side code
2. **Always validate input** on both client and server
3. **Use HTTPS** in production
4. **Implement rate limiting** for auth endpoints
5. **Regular security audits** of RLS policies
6. **Keep dependencies** updated

This authentication system provides a solid foundation for the digital signature platform with comprehensive security, role-based access control, and excellent user experience.