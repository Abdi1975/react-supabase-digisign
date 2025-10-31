import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, AuthErrorBoundary } from './contexts/AuthContext'
import { ProtectedRoute, AdminRoute, UserRoute, AuthRoute } from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'

// Auth pages
import LoginForm from './components/auth/LoginForm'
import RegisterForm from './components/auth/RegisterForm'
import ForgotPasswordForm from './components/auth/ForgotPasswordForm'

// Placeholder components for routes (these will be implemented in subsequent tasks)
const Dashboard = () => <div className="p-6"><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-gray-600">Welcome to your dashboard!</p></div>
const Templates = () => <div className="p-6"><h1 className="text-2xl font-bold">Templates</h1><p className="text-gray-600">Manage your document templates here.</p></div>
const Documents = () => <div className="p-6"><h1 className="text-2xl font-bold">Documents</h1><p className="text-gray-600">Manage your documents here.</p></div>
const MyDocuments = () => <div className="p-6"><h1 className="text-2xl font-bold">My Documents</h1><p className="text-gray-600">View and sign your documents here.</p></div>
const Users = () => <div className="p-6"><h1 className="text-2xl font-bold">Users</h1><p className="text-gray-600">Manage users here (Admin only).</p></div>
const Settings = () => <div className="p-6"><h1 className="text-2xl font-bold">Settings</h1><p className="text-gray-600">Manage your account settings here.</p></div>

// Error pages
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Page not found</p>
      <a href="/dashboard" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
        Go to Dashboard
      </a>
    </div>
  </div>
)

const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center max-w-md mx-auto p-6">
      <div className="h-16 w-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
      <p className="text-gray-600 mb-6">
        You don't have permission to access this page.
      </p>
      <a href="/dashboard" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
        Back to Dashboard
      </a>
    </div>
  </div>
)

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on authentication errors
        if (error && typeof error === 'object' && 'message' in error) {
          const message = (error as any).message
          if (message.includes('authentication') || message.includes('authorization')) {
            return false
          }
        }
        return failureCount < 3
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    },
    mutations: {
      retry: 1,
    },
  },
})

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <AuthProvider>
            <AuthErrorBoundary>
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={
                  <AuthRoute>
                    <LoginForm />
                  </AuthRoute>
                } />
                <Route path="/register" element={
                  <AuthRoute>
                    <RegisterForm />
                  </AuthRoute>
                } />
                <Route path="/forgot-password" element={
                  <AuthRoute>
                    <ForgotPasswordForm />
                  </AuthRoute>
                } />

                {/* Protected routes with layout */}
                <Route path="/" element={
                  <ProtectedRoute>
                    <Layout>
                      <Navigate to="/dashboard" replace />
                    </Layout>
                  </ProtectedRoute>
                } />

                {/* Dashboard - accessible to all authenticated users */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Layout>
                      <Dashboard />
                    </Layout>
                  </ProtectedRoute>
                } />

                {/* Templates - accessible to all authenticated users */}
                <Route path="/templates" element={
                  <ProtectedRoute>
                    <Layout>
                      <Templates />
                    </Layout>
                  </ProtectedRoute>
                } />

                {/* Documents - admin only */}
                <Route path="/documents/*" element={
                  <AdminRoute>
                    <Layout>
                      <Documents />
                    </Layout>
                  </AdminRoute>
                } />

                {/* My Documents - user only */}
                <Route path="/my-documents/*" element={
                  <UserRoute>
                    <Layout>
                      <MyDocuments />
                    </Layout>
                  </UserRoute>
                } />

                {/* Users - admin only */}
                <Route path="/users" element={
                  <AdminRoute>
                    <Layout>
                      <Users />
                    </Layout>
                  </AdminRoute>
                } />

                {/* Settings - accessible to all authenticated users */}
                <Route path="/settings" element={
                  <ProtectedRoute>
                    <Layout>
                      <Settings />
                    </Layout>
                  </ProtectedRoute>
                } />

                {/* Error pages */}
                <Route path="/unauthorized" element={<Unauthorized />} />
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>
            </AuthErrorBoundary>
          </AuthProvider>
        </Router>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

// Error boundary for the entire app
class ErrorBoundary extends React.Component<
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
    console.error('App Error Boundary caught an error:', error, errorInfo)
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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-600 mb-6">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default App
