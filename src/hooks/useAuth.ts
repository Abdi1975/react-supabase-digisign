import { useCallback } from 'react'
import { useAuth as useAuthContext } from '../contexts/AuthContext'
import { UserRole } from '../types/database'

// Enhanced auth hook with additional utilities
export const useAuth = () => {
  const auth = useAuthContext()

  // Permission check helpers
  const hasPermission = useCallback((permission: string) => {
    if (!auth.isAuthenticated) return false

    // Role-based permissions
    switch (permission) {
      case 'view_templates':
        return true // All authenticated users can view templates

      case 'create_templates':
        return auth.isAdmin

      case 'manage_documents':
        return auth.isAdmin

      case 'sign_documents':
        return auth.isUser

      case 'view_users':
        return auth.isAdmin

      case 'manage_users':
        return auth.isAdmin

      default:
        return false
    }
  }, [auth.isAuthenticated, auth.isAdmin, auth.isUser])

  // Check if user can access a specific route
  const canAccessRoute = useCallback((route: string) => {
    if (!auth.isAuthenticated) {
      // Public routes
      const publicRoutes = ['/login', '/register', '/forgot-password']
      return publicRoutes.includes(route)
    }

    // Protected routes based on role
    if (auth.isAdmin) {
      // Admin can access all routes
      return true
    }

    if (auth.isUser) {
      // User can access these routes
      const userRoutes = [
        '/dashboard',
        '/templates',
        '/my-documents',
        '/settings'
      ]
      return userRoutes.some(r => route.startsWith(r))
    }

    return false
  }, [auth.isAuthenticated, auth.isAdmin, auth.isUser])

  // Get user display name
  const getDisplayName = useCallback(() => {
    if (!auth.userProfile) return 'Unknown User'
    return auth.userProfile.name || auth.userProfile.email || 'Unknown User'
  }, [auth.userProfile])

  // Get user initials for avatar
  const getUserInitials = useCallback(() => {
    if (!auth.userProfile?.name) return 'U'
    return auth.userProfile.name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }, [auth.userProfile])

  // Check if user is on mobile device
  const isMobile = useCallback(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768
  }, [])

  // Format role for display
  const formatRole = useCallback((role?: UserRole) => {
    switch (role) {
      case 'admin':
        return 'Administrator'
      case 'user':
        return 'User'
      default:
        return 'Unknown'
    }
  }, [])

  return {
    ...auth,
    hasPermission,
    canAccessRoute,
    getDisplayName,
    getUserInitials,
    isMobile,
    formatRole
  }
}

// Role-specific hooks for better type safety
export const useAdminAuth = () => {
  const auth = useAuth()

  if (!auth.isAdmin) {
    throw new Error('This hook can only be used by admin users')
  }

  return auth
}

export const useUserAuth = () => {
  const auth = useAuth()

  if (!auth.isUser) {
    throw new Error('This hook can only be used by regular users')
  }

  return auth
}

// Hook for authentication state management
export const useAuthState = () => {
  const auth = useAuth()

  const isLoading = auth.loading
  const isAuthenticated = auth.isAuthenticated
  const isInitialLoading = isLoading && !auth.user

  return {
    isLoading,
    isAuthenticated,
    isInitialLoading,
    user: auth.user,
    userProfile: auth.userProfile,
    role: auth.role,
    isAdmin: auth.isAdmin,
    isUser: auth.isUser
  }
}

// Hook for authentication actions
export const useAuthActions = () => {
  const auth = useAuth()

  const signIn = async (email: string, password: string) => {
    return auth.signIn(email, password)
  }

  const signUp = async (email: string, password: string, name: string, role: UserRole) => {
    return auth.signUp(email, password, name, role)
  }

  const signOut = async () => {
    return auth.signOut()
  }

  const resetPassword = async (email: string) => {
    return auth.resetPassword(email)
  }

  const updatePassword = async (password: string) => {
    return auth.updatePassword(password)
  }

  const refreshProfile = async () => {
    return auth.refreshProfile()
  }

  return {
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile
  }
}

export default useAuth