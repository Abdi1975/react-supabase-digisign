import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Create Supabase client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Auth helper functions
export const auth = {
  // Get current user
  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return user
  },

  // Sign up
  signUp: async (email: string, password: string, name: string, role: 'admin' | 'user') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role
        }
      }
    })

    if (error) throw error

    // Create user profile in the users table
    if (data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: data.user.id,
          email,
          name,
          role
        })

      if (profileError) throw profileError
    }

    return data
  },

  // Sign in
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) throw error
    return data
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  // Reset password
  resetPassword: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) throw error
  },

  // Update password
  updatePassword: async (password: string) => {
    const { error } = await supabase.auth.updateUser({
      password
    })
    if (error) throw error
  },

  // Listen to auth changes
  onAuthStateChange: (callback: (event: any, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback)
  }
}

// Storage helper functions
export const storage = {
  // Upload file
  uploadFile: async (
    bucket: string,
    path: string,
    file: File,
    options: { cacheControl?: string; upsert?: boolean } = {}
  ) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        ...options
      })

    if (error) throw error
    return data
  },

  // Get public URL
  getPublicUrl: (bucket: string, path: string) => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)

    return data.publicUrl
  },

  // Create signed URL
  createSignedUrl: async (bucket: string, path: string, expiresIn: number = 3600) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn)

    if (error) throw error
    return data
  },

  // Delete file
  deleteFile: async (bucket: string, path: string) => {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) throw error
  },

  // List files
  listFiles: async (bucket: string, folder?: string, options: { limit?: number; offset?: number } = {}) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder, options)

    if (error) throw error
    return data
  }
}

// Database helper functions
export const db = {
  // Users
  users: {
    getProfile: async (userId: string) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      return data
    },

    updateProfile: async (userId: string, updates: Partial<Database['public']['Tables']['users']['Update']>) => {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      return data
    },

    getAllUsers: async (role?: 'admin' | 'user') => {
      let query = supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })

      if (role) {
        query = query.eq('role', role)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    }
  },

  // Templates
  templates: {
    getTemplates: async (ownerId?: string) => {
      let query = supabase
        .from('templates')
        .select('*')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })

      if (ownerId) {
        query = query.eq('owner_id', ownerId)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },

    getTemplate: async (templateId: string) => {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .eq('id', templateId)
        .single()

      if (error) throw error
      return data
    },

    createTemplate: async (template: Database['public']['Tables']['templates']['Insert']) => {
      const { data, error } = await supabase
        .from('templates')
        .insert(template)
        .select()
        .single()

      if (error) throw error
      return data
    },

    updateTemplate: async (templateId: string, updates: Database['public']['Tables']['templates']['Update']) => {
      const { data, error } = await supabase
        .from('templates')
        .update(updates)
        .eq('id', templateId)
        .select()
        .single()

      if (error) throw error
      return data
    },

    deleteTemplate: async (templateId: string) => {
      const { error } = await supabase
        .from('templates')
        .update({ is_active: false })
        .eq('id', templateId)

      if (error) throw error
    }
  },

  // Documents
  documents: {
    getDocuments: async (userId: string, userRole: 'admin' | 'user', status?: string) => {
      let query = supabase
        .from('document_dashboard')
        .select('*')
        .order('updated_at', { ascending: false })

      if (userRole === 'admin') {
        query = query.eq('admin_email', (await supabase.from('users').select('email').eq('id', userId).single()).data?.email)
      } else {
        query = query.eq('user_email', (await supabase.from('users').select('email').eq('id', userId).single()).data?.email)
      }

      if (status) {
        query = query.eq('status', status)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },

    getDocument: async (documentId: string) => {
      const { data, error } = await supabase
        .from('documents')
        .select(`
          *,
          admin:users!documents_admin_id_fkey (name, email),
          user:users!documents_user_id_fkey (name, email),
          template:templates (name, description, html_content, merge_fields)
        `)
        .eq('id', documentId)
        .single()

      if (error) throw error
      return data
    },

    createDocument: async (document: Database['public']['Tables']['documents']['Insert']) => {
      const { data, error } = await supabase
        .from('documents')
        .insert(document)
        .select()
        .single()

      if (error) throw error
      return data
    },

    updateDocument: async (documentId: string, updates: Database['public']['Tables']['documents']['Update']) => {
      const { data, error } = await supabase
        .from('documents')
        .update(updates)
        .eq('id', documentId)
        .select()
        .single()

      if (error) throw error
      return data
    },

    deleteDocument: async (documentId: string) => {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', documentId)

      if (error) throw error
    },

    searchDocuments: async (
      searchTerm: string,
      userId: string,
      statusFilter?: string,
      limit = 20,
      offset = 0
    ) => {
      const { data, error } = await supabase
        .rpc('search_documents', {
          search_term: searchTerm,
          user_uuid: userId,
          status_filter: statusFilter,
          limit_count: limit,
          offset_count: offset
        })

      if (error) throw error
      return data
    }
  },

  // Chats
  chats: {
    getChatMessages: async (documentId: string, limit = 50) => {
      const { data, error } = await supabase
        .rpc('get_recent_chat_messages', {
          document_uuid: documentId,
          limit_count: limit
        })

      if (error) throw error
      return data
    },

    sendMessage: async (documentId: string, message: string, userId: string) => {
      const { data, error } = await supabase
        .rpc('send_chat_message', {
          document_uuid: documentId,
          message_text: message,
          user_uuid: userId
        })

      if (error) throw error
      return data
    },

    markAsRead: async (documentId: string, userId: string) => {
      const { error } = await supabase
        .from('chats')
        .update({ is_read: true })
        .eq('document_id', documentId)
        .neq('sender_id', userId)
        .eq('is_read', false)

      if (error) throw error
    }
  },

  // Signatures
  signatures: {
    getSignature: async (documentId: string) => {
      const { data, error } = await supabase
        .from('signatures')
        .select('*')
        .eq('document_id', documentId)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data
    },

    createSignature: async (
      documentId: string,
      signatureData: string,
      userId: string,
      ipAddress?: string,
      deviceInfo?: string,
      userAgent?: string
    ) => {
      const { data, error } = await supabase
        .rpc('sign_document', {
          document_uuid: documentId,
          signature_data: signatureData,
          user_uuid: userId,
          ip_address: ipAddress,
          device_info: deviceInfo,
          user_agent: userAgent
        })

      if (error) throw error
      return data
    }
  },

  // Notifications
  notifications: {
    getNotifications: async (userId: string, unreadOnly = false) => {
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (unreadOnly) {
        query = query.eq('is_read', false)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },

    getUnreadCount: async (userId: string) => {
      const { data, error } = await supabase
        .rpc('get_unread_notification_count', {
          user_uuid: userId
        })

      if (error) throw error
      return data
    },

    markAsRead: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)

      if (error) throw error
    },

    markAllAsRead: async (userId: string, documentId?: string) => {
      const { data, error } = await supabase
        .rpc('mark_notifications_read', {
          user_uuid: userId,
          document_uuid: documentId
        })

      if (error) throw error
      return data
    }
  },

  // Statistics
  stats: {
    getAdminStats: async (adminId: string) => {
      const { data, error } = await supabase
        .rpc('get_admin_document_stats', {
          admin_uuid: adminId
        })

      if (error) throw error
      return data
    },

    getUserStats: async (userId: string) => {
      const { data, error } = await supabase
        .rpc('get_user_document_stats', {
          user_uuid: userId
        })

      if (error) throw error
      return data
    }
  }
}

// Real-time subscription helper
export const subscribeToTable = <T>(
  table: string,
  callback: (payload: T) => void,
  filter?: { column: string; value: any }
) => {
  let channel = supabase.channel(`${table}-changes`)

  if (filter) {
    channel = channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table,
        filter: `${filter.column}=eq.${filter.value}`
      },
      (payload) => callback(payload as T)
    )
  } else {
    channel = channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table
      },
      (payload) => callback(payload as T)
    )
  }

  return channel.subscribe()
}

// Utility functions
export const utils = {
  // Get device info
  getDeviceInfo: () => {
    const userAgent = navigator.userAgent
    const platform = navigator.platform

    const getBrowserName = (userAgentStr: string) => {
    if (userAgentStr.includes('Chrome')) return 'Chrome'
    if (userAgentStr.includes('Firefox')) return 'Firefox'
    if (userAgentStr.includes('Safari')) return 'Safari'
    if (userAgentStr.includes('Edge')) return 'Edge'
    return 'Unknown'
  }

  const getOSName = (userAgentStr: string, platformStr: string) => {
    if (userAgentStr.includes('Windows')) return 'Windows'
    if (userAgentStr.includes('Mac')) return 'macOS'
    if (userAgentStr.includes('Linux')) return 'Linux'
    if (userAgentStr.includes('Android')) return 'Android'
    if (userAgentStr.includes('iOS') || /iPhone|iPad|iPod/.test(userAgentStr)) return 'iOS'
    return platformStr || 'Unknown'
  }

  return {
      userAgent: userAgent || '',
      platform: platform || '',
      isMobile: userAgent ? /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent) : false,
      browser: getBrowserName(userAgent || ''),
      os: getOSName(userAgent || '', platform || '')
    }
  },

  // Generate file path for storage
  generateSignaturePath: (userId: string, documentId: string, filename: string) => {
    return `${userId}/${documentId}/${filename}`
  },

  generateDocumentPath: (documentId: string, filename: string) => {
    return `${documentId}/${filename}`
  },

  generateTemplatePath: (templateId: string, filename: string) => {
    return `${templateId}/${filename}`
  }
}

export default supabase