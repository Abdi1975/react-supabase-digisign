import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { UserRole } from '../../types/database'
import { Loader2, Lock, Shield, User } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredRole?: UserRole | UserRole[]
  fallbackPath?: string
  fallbackComponent?: React.ReactNode
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requiredRole,
  fallbackPath = '/login',
  fallbackComponent
}) => {
  const { loading, isAuthenticated, role } = useAuth()
  const location = useLocation()

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Check if authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    if (fallbackComponent) {
      return <>{fallbackComponent}</>
    }
    return <Navigate to={fallbackPath} state={{ from: location }} replace />
  }

  // Check role-based access if role is specified
  if (requiredRole && isAuthenticated) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]

    if (!roles.includes(role as UserRole)) {
      if (fallbackComponent) {
        return <>{fallbackComponent}</>
      }
      return <Navigate to="/unauthorized" replace />
    }
  }

  // If user is authenticated and passes all checks, render children
  if (isAuthenticated) {
    return <>{children}</>
  }

  // If no authentication is required, render children
  return <>{children}</>
}

// Role-specific protected route components
export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute
      requiredRole="admin"
      fallbackComponent={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md mx-auto p-6">
            <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Access Required</h1>
            <p className="text-gray-600 mb-6">
              You need administrator privileges to access this page.
            </p>
            <div className="space-y-2">
              <p className="text-sm text-gray-500">
                Current role: <span className="font-medium">Unknown</span>
              </p>
              <p className="text-sm text-gray-500">
                Required role: <span className="font-medium">Admin</span>
              </p>
            </div>
          </div>
        </div>
      }
    >
      {children}
    </ProtectedRoute>
  )
}

export const UserRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute
      requiredRole="user"
      fallbackComponent={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md mx-auto p-6">
            <User className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">User Access Required</h1>
            <p className="text-gray-600 mb-6">
              You need user privileges to access this page.
            </p>
            <div className="space-y-2">
              <p className="text-sm text-gray-500">
                Current role: <span className="font-medium">Unknown</span>
              </p>
              <p className="text-sm text-gray-500">
                Required role: <span className="font-medium">User</span>
              </p>
            </div>
          </div>
        </div>
      }
    >
      {children}
    </ProtectedRoute>
  )
}

export const AuthRoute: React.FC<{
  children: React.ReactNode
  redirectTo?: string
}> = ({
  children,
  redirectTo = '/dashboard'
}) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // If user is already authenticated, redirect to dashboard or specified path
  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  // If not authenticated, show the auth page (login/register)
  return <>{children}</>
}

// Higher-order components for role-based access
export const withAdminAuth = <P extends object>(Component: React.ComponentType<P>) => {
  return (props: P) => (
    <AdminRoute>
      <Component {...props} />
    </AdminRoute>
  )
}

export const withUserAuth = <P extends object>(Component: React.ComponentType<P>) => {
  return (props: P) => (
    <UserRoute>
      <Component {...props} />
    </UserRoute>
  )
}

export const withAuth = <P extends object>(Component: React.ComponentType<P>) => {
  return (props: P) => (
    <ProtectedRoute>
      <Component {...props} />
    </ProtectedRoute>
  )
}

// Error boundary for auth errors
export class AuthErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Auth Error Boundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md mx-auto p-6">
            <Lock className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Authentication Error</h1>
            <p className="text-gray-600 mb-6">
              {this.state.error?.message || 'An authentication error occurred.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ProtectedRoute