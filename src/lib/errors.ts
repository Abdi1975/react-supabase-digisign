// Custom error classes for better error handling

export class AppError extends Error {
  public readonly statusCode: number
  public readonly isOperational: boolean
  public readonly code?: string

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    code?: string
  ) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.code = code

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError)
    }

    // Set prototype explicitly for instanceof checks
    Object.setPrototypeOf(this, AppError.prototype)
  }
}

export class ValidationError extends AppError {
  public readonly field?: string

  constructor(message: string, field?: string, code?: string) {
    super(message, 400, true, code)
    this.field = field
  }

  static fromZodError(error: any): ValidationError {
    const field = error.errors?.[0]?.path?.join('.')
    const message = error.errors?.[0]?.message || 'Validation failed'
    const code = error.errors?.[0]?.code

    return new ValidationError(message, field, code)
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, true, 'AUTHENTICATION_ERROR')
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403, true, 'AUTHORIZATION_ERROR')
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, true, 'NOT_FOUND_ERROR')
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409, true, 'CONFLICT_ERROR')
  }
}

export class NetworkError extends AppError {
  constructor(message: string = 'Network error occurred') {
    super(message, 0, true, 'NETWORK_ERROR')
  }
}

export class StorageError extends AppError {
  constructor(message: string, code?: string) {
    super(message, 400, true, code || 'STORAGE_ERROR')
  }
}

export class SupabaseError extends AppError {
  public readonly supabaseCode?: string
  public readonly details?: any

  constructor(message: string, supabaseCode?: string, details?: any, statusCode?: number) {
    super(message, statusCode || 500, true, supabaseCode || 'SUPABASE_ERROR')
    this.supabaseCode = supabaseCode
    this.details = details
  }

  static fromSupabaseError(error: any): SupabaseError {
    const message = error.message || 'Supabase operation failed'
    const code = error.code
    const details = error.details

    // Map common Supabase error codes to appropriate HTTP status codes
    let statusCode = 500
    switch (code) {
      case 'PGRST116': // Not found
        statusCode = 404
        break
      case 'PGRST301': // Unauthorized
      case '23505': // Unique violation
        statusCode = 409
        break
      case 'PGRST204': // No content
        statusCode = 404
        break
      case '42501': // Permission denied
        statusCode = 403
        break
      case '28P01': // Invalid password
        statusCode = 401
        break
    }

    return new SupabaseError(message, code, details, statusCode)
  }
}

// Error handler utility functions
export const handleSupabaseError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error
  }

  // Handle Supabase specific errors
  if (error?.code) {
    return SupabaseError.fromSupabaseError(error)
  }

  // Handle network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return new NetworkError('Network connection failed. Please check your internet connection.')
  }

  // Handle validation errors
  if (error.name === 'ZodError') {
    return ValidationError.fromZodError(error)
  }

  // Generic error
  return new AppError(error.message || 'An unexpected error occurred')
}

export const isOperationalError = (error: Error): boolean => {
  if (error instanceof AppError) {
    return error.isOperational
  }
  return false
}

// Error logging utility
export const logError = (error: Error, context?: any): void => {
  const errorData = {
    message: error.message,
    stack: error.stack,
    name: error.name,
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href
  }

  // In development, log to console
  if (import.meta.env.DEV) {
    console.error('Application Error:', errorData)
  }

  // In production, you could send this to an error tracking service
  // like Sentry, LogRocket, etc.
  if (import.meta.env.PROD) {
    // Add error tracking service integration here
    console.error('Production error:', errorData)
  }
}

// Error message constants
export const ERROR_MESSAGES = {
  // Authentication errors
  INVALID_CREDENTIALS: 'Invalid email or password',
  SESSION_EXPIRED: 'Your session has expired. Please log in again',
  ACCESS_DENIED: 'You do not have permission to perform this action',
  ACCOUNT_NOT_FOUND: 'Account not found',
  EMAIL_NOT_VERIFIED: 'Please verify your email address',

  // Validation errors
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PASSWORD: 'Password must be at least 8 characters with uppercase, lowercase, and numbers',
  PASSWORDS_DONT_MATCH: 'Passwords do not match',
  INVALID_PHONE: 'Please enter a valid phone number',

  // Document errors
  DOCUMENT_NOT_FOUND: 'Document not found',
  DOCUMENT_ALREADY_SIGNED: 'This document has already been signed',
  DOCUMENT_NOT_PENDING: 'This document cannot be signed in its current state',
  TEMPLATE_NOT_FOUND: 'Template not found',
  TEMPLATE_INACTIVE: 'This template is no longer active',

  // File upload errors
  FILE_TOO_LARGE: 'File size exceeds the maximum allowed size',
  INVALID_FILE_TYPE: 'Invalid file type',
  UPLOAD_FAILED: 'File upload failed. Please try again',

  // Chat errors
  MESSAGE_TOO_LONG: 'Message exceeds maximum character limit',
  CANNOT_SEND_MESSAGE: 'Cannot send message to this document',

  // Storage errors
  SIGNATURE_UPLOAD_FAILED: 'Failed to upload signature',
  PDF_GENERATION_FAILED: 'Failed to generate PDF document',

  // Network errors
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection',
  SERVER_ERROR: 'Server error occurred. Please try again later',
  TIMEOUT_ERROR: 'Request timed out. Please try again',

  // Generic errors
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again',
  OPERATION_FAILED: 'Operation failed. Please try again'
} as const

// Error type guards
export const isValidationError = (error: Error): error is ValidationError => {
  return error instanceof ValidationError
}

export const isAuthenticationError = (error: Error): error is AuthenticationError => {
  return error instanceof AuthenticationError
}

export const isAuthorizationError = (error: Error): error is AuthorizationError => {
  return error instanceof AuthorizationError
}

export const isNotFoundError = (error: Error): error is NotFoundError => {
  return error instanceof NotFoundError
}

export const isNetworkError = (error: Error): error is NetworkError => {
  return error instanceof NetworkError
}

export const isSupabaseError = (error: Error): error is SupabaseError => {
  return error instanceof SupabaseError
}

// Error boundary helper
export const getErrorDisplayInfo = (error: Error): {
  title: string
  message: string
  action?: string
  shouldRetry?: boolean
} => {
  if (isValidationError(error)) {
    return {
      title: 'Validation Error',
      message: error.message,
      action: 'Please check your input and try again.'
    }
  }

  if (isAuthenticationError(error)) {
    return {
      title: 'Authentication Required',
      message: error.message,
      action: 'Please log in to continue.'
    }
  }

  if (isAuthorizationError(error)) {
    return {
      title: 'Access Denied',
      message: error.message,
      action: 'You do not have permission to perform this action.'
    }
  }

  if (isNotFoundError(error)) {
    return {
      title: 'Not Found',
      message: error.message,
      action: 'The requested resource could not be found.'
    }
  }

  if (isNetworkError(error)) {
    return {
      title: 'Network Error',
      message: error.message,
      action: 'Please check your internet connection and try again.',
      shouldRetry: true
    }
  }

  if (isSupabaseError(error)) {
    return {
      title: 'Database Error',
      message: error.message,
      action: 'An error occurred while processing your request.',
      shouldRetry: true
    }
  }

  return {
    title: 'Error',
    message: error.message || ERROR_MESSAGES.UNKNOWN_ERROR,
    action: 'Please try again or contact support if the problem persists.',
    shouldRetry: true
  }
}

export default {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  NetworkError,
  StorageError,
  SupabaseError,
  handleSupabaseError,
  isOperationalError,
  logError,
  ERROR_MESSAGES,
  isValidationError,
  isAuthenticationError,
  isAuthorizationError,
  isNotFoundError,
  isNetworkError,
  isSupabaseError,
  getErrorDisplayInfo
}