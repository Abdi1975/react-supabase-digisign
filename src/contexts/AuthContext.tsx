import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback
} from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase, auth } from '../lib/supabase'
import { User as AppUser, UserRole } from '../types/database'
import { handleSupabaseError, AuthenticationError, logError } from '../lib/errors'

interface AuthContextType {
  user: User | null
  userProfile: AppUser | null
  session: Session | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  isUser: boolean
  role: UserRole | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string, role: UserRole) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<AppUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  // Computed values
  const isAuthenticated = !!user && !!userProfile
  const isAdmin = userProfile?.role === 'admin'
  const isUser = userProfile?.role === 'user'
  const role = userProfile?.role || null

  // Load user profile from database
  const loadUserProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        throw handleSupabaseError(error)
      }

      if (!data) {
        throw new AuthenticationError('User profile not found')
      }

      setUserProfile(data)
    } catch (error) {
      logError(error as Error, { action: 'loadUserProfile', userId })
      throw error
    }
  }, [])

  // Initialize auth state
  useEffect(() => {
    let mounted = true

    const initializeAuth = async () => {
      try {
        setLoading(true)

        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession()

        if (error) {
          throw handleSupabaseError(error)
        }

        if (session?.user && mounted) {
          setUser(session.user)
          setSession(session)

          // Load user profile
          await loadUserProfile(session.user.id)
        }
      } catch (error) {
        logError(error as Error, { action: 'initializeAuth' })

        // Don't throw error here, just log it and continue with unauthenticated state
        if (mounted) {
          setUser(null)
          setUserProfile(null)
          setSession(null)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return

        console.log('Auth state changed:', event, session?.user?.id)

        try {
          if (event === 'SIGNED_IN' && session?.user) {
            setUser(session.user)
            setSession(session)
            await loadUserProfile(session.user.id)
          } else if (event === 'SIGNED_OUT') {
            setUser(null)
            setUserProfile(null)
            setSession(null)
          } else if (event === 'TOKEN_REFRESHED' && session?.user) {
            setSession(session)
            setUser(session.user)
          } else if (event === 'USER_UPDATED' && session?.user) {
            setUser(session.user)
            setSession(session)
            await loadUserProfile(session.user.id)
          }
        } catch (error) {
          logError(error as Error, {
            action: 'authStateChange',
            event,
            userId: session?.user?.id
          })
        } finally {
          setLoading(false)
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadUserProfile])

  // Sign in function
  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true)

      const data = await auth.signIn(email, password)

      if (!data.user) {
        throw new AuthenticationError('Sign in failed')
      }

      console.log('User signed in successfully:', data.user.id)
    } catch (error) {
      logError(error as Error, { action: 'signIn', email })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Sign up function
  const signUp = async (email: string, password: string, name: string, role: UserRole) => {
    try {
      setLoading(true)

      const data = await auth.signUp(email, password, name, role)

      if (!data.user) {
        throw new AuthenticationError('Sign up failed')
      }

      console.log('User signed up successfully:', data.user.id)
    } catch (error) {
      logError(error as Error, { action: 'signUp', email, name, role })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Sign out function
  const signOut = async () => {
    try {
      setLoading(true)

      await auth.signOut()

      console.log('User signed out successfully')
    } catch (error) {
      logError(error as Error, { action: 'signOut' })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Reset password function
  const resetPassword = async (email: string) => {
    try {
      await auth.resetPassword(email)

      console.log('Password reset email sent:', email)
    } catch (error) {
      logError(error as Error, { action: 'resetPassword', email })
      throw error
    }
  }

  // Update password function
  const updatePassword = async (password: string) => {
    try {
      await auth.updatePassword(password)

      console.log('Password updated successfully')
    } catch (error) {
      logError(error as Error, { action: 'updatePassword' })
      throw error
    }
  }

  // Refresh profile function
  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadUserProfile(user.id)
    }
  }, [user, loadUserProfile])

  const value: AuthContextType = {
    user,
    userProfile,
    session,
    loading,
    isAuthenticated,
    isAdmin,
    isUser,
    role,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}

// Custom hooks for role-based access
export const useRequireAuth = (): AuthContextType => {
  const auth = useAuth()

  if (!auth.isAuthenticated) {
    throw new AuthenticationError('Authentication required')
  }

  return auth
}

export const useRequireAdmin = (): AuthContextType => {
  const auth = useRequireAuth()

  if (!auth.isAdmin) {
    throw new AuthenticationError('Admin access required')
  }

  return auth
}

export const useRequireUser = (): AuthContextType => {
  const auth = useRequireAuth()

  if (!auth.isUser) {
    throw new AuthenticationError('User access required')
  }

  return auth
}

// Error boundary for authentication errors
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
            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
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

export default AuthContext