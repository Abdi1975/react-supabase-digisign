import { z } from 'zod'

// User validation schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['admin', 'user'], {
    required_error: 'Please select a role'
  }),
  confirmPassword: z.string().min(8, 'Password confirmation is required')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

export const profileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  avatar_url: z.string().url().optional().or(z.literal(''))
})

// Template validation schemas
export const templateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  description: z.string().optional(),
  html_content: z.string().min(1, 'Template content is required'),
  merge_fields: z.array(z.object({
    name: z.string().min(1, 'Field name is required'),
    label: z.string().min(1, 'Field label is required'),
    type: z.enum(['text', 'textarea', 'date', 'time', 'number', 'select', 'checkbox']),
    options: z.array(z.string()).optional(),
    required: z.boolean().default(false),
    default: z.union([z.string(), z.number(), z.boolean()]).optional()
  })).default([])
})

export const mergeFieldSchema = z.object({
  name: z.string()
    .min(1, 'Field name is required')
    .regex(/^[A-Z_][A-Z0-9_]*$/, 'Field name must be uppercase and contain only letters, numbers, and underscores'),
  label: z.string().min(1, 'Field label is required'),
  type: z.enum(['text', 'textarea', 'date', 'time', 'number', 'select', 'checkbox'], {
    required_error: 'Field type is required'
  }),
  options: z.array(z.string()).optional(),
  required: z.boolean().default(false),
  default: z.union([z.string(), z.number(), z.boolean()]).optional()
}).refine((data) => {
  if (data.type === 'select' && (!data.options || data.options.length === 0)) {
    return false
  }
  return true
}, {
  message: "Select fields must have at least one option",
  path: ["options"]
})

// Document validation schemas
export const documentSchema = z.object({
  template_id: z.string().uuid().optional(),
  user_id: z.string().uuid('Please select a user'),
  title: z.string().min(1, 'Document title is required'),
  description: z.string().optional(),
  data: z.record(z.any())
})

export const documentUpdateSchema = z.object({
  title: z.string().min(1, 'Document title is required').optional(),
  description: z.string().optional(),
  data: z.record(z.any()).optional(),
  status: z.enum(['draft', 'pending', 'signed', 'cancelled']).optional()
})

// Chat validation schemas
export const chatMessageSchema = z.object({
  message: z.string()
    .min(1, 'Message cannot be empty')
    .max(1000, 'Message must be less than 1000 characters'),
  document_id: z.string().uuid()
})

// Signature validation schemas
export const signatureSchema = z.object({
  signature: z.string()
    .min(100, 'Invalid signature data')
    .regex(/^data:image\/(png|jpeg|jpg);base64,/, 'Signature must be a valid base64 image'),
  document_id: z.string().uuid()
})

// Notification validation schemas
export const notificationSchema = z.object({
  user_id: z.string().uuid(),
  document_id: z.string().uuid().optional(),
  title: z.string().min(1, 'Notification title is required'),
  message: z.string().min(1, 'Notification message is required'),
  type: z.enum(['info', 'success', 'warning', 'error']).default('info'),
  metadata: z.record(z.any()).optional()
})

// Search and filter schemas
export const searchSchema = z.object({
  query: z.string().optional(),
  status: z.enum(['draft', 'pending', 'signed', 'cancelled']).optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0)
})

// Form field validation helpers
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password: string): {
  isValid: boolean
  errors: string[]
} => {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }

  if (!/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }

  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }

  if (!/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
}

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export const validateMergeFieldName = (name: string): boolean => {
  const fieldNameRegex = /^[A-Z_][A-Z0-9_]*$/
  return fieldNameRegex.test(name)
}

// File validation
export const validateFile = (
  file: File,
  options: {
    maxSize?: number // in bytes
    allowedTypes?: string[]
    required?: boolean
  } = {}
): { isValid: boolean; error?: string } => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
    required = false
  } = options

  if (!file && required) {
    return { isValid: false, error: 'File is required' }
  }

  if (!file && !required) {
    return { isValid: true }
  }

  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`
    }
  }

  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `File type must be one of: ${allowedTypes.join(', ')}`
    }
  }

  return { isValid: true }
}

// HTML validation for templates
export const validateTemplateHtml = (html: string): {
  isValid: boolean
  errors: string[]
  warnings: string[]
} => {
  const errors: string[] = []
  const warnings: string[] = []

  // Check for required merge fields syntax
  const mergeFieldRegex = /\{\{([A-Z_][A-Z0-9_]*)\}\}/g
  const mergeFields = html.match(mergeFieldRegex) || []

  if (mergeFields.length === 0) {
    warnings.push('No merge fields found in template')
  }

  // Check for unclosed tags
  const divRegex = /<div[^>]*>/g
  const closingDivRegex = /<\/div>/g
  const openDivs = (html.match(divRegex) || []).length
  const closingDivs = (html.match(closingDivRegex) || []).length

  if (openDivs !== closingDivs) {
    errors.push('Unclosed div tags detected')
  }

  // Check for style tags
  if (!html.includes('<style') && !html.includes('<link')) {
    warnings.push('No CSS styling found in template')
  }

  // Check for signature areas
  if (!html.toLowerCase().includes('signature')) {
    warnings.push('No signature area found in template')
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}

// Export types for use in components
export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>
export type TemplateFormData = z.infer<typeof templateSchema>
export type MergeFieldFormData = z.infer<typeof mergeFieldSchema>
export type DocumentFormData = z.infer<typeof documentSchema>
export type DocumentUpdateFormData = z.infer<typeof documentUpdateSchema>
export type ChatMessageFormData = z.infer<typeof chatMessageSchema>
export type SignatureFormData = z.infer<typeof signatureSchema>
export type NotificationFormData = z.infer<typeof notificationSchema>
export type SearchFormData = z.infer<typeof searchSchema>