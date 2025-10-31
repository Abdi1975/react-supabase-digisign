// Database type definitions for the Digital Signature Agreement Platform
// These types are generated to match the Supabase database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'admin' | 'user'
          avatar_url: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role: 'admin' | 'user'
          avatar_url?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'admin' | 'user'
          avatar_url?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          owner_id: string
          name: string
          description: string | null
          html_content: string
          merge_fields: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name: string
          description?: string | null
          html_content: string
          merge_fields?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          name?: string
          description?: string | null
          html_content?: string
          merge_fields?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          template_id: string | null
          admin_id: string
          user_id: string
          title: string
          description: string | null
          data: Json
          status: 'draft' | 'pending' | 'signed' | 'cancelled'
          final_pdf_url: string | null
          final_pdf_hash: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          template_id?: string | null
          admin_id: string
          user_id: string
          title: string
          description?: string | null
          data?: Json
          status?: 'draft' | 'pending' | 'signed' | 'cancelled'
          final_pdf_url?: string | null
          final_pdf_hash?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          template_id?: string | null
          admin_id?: string
          user_id?: string
          title?: string
          description?: string | null
          data?: Json
          status?: 'draft' | 'pending' | 'signed' | 'cancelled'
          final_pdf_url?: string | null
          final_pdf_hash?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      chats: {
        Row: {
          id: string
          document_id: string
          sender_id: string
          role: 'admin' | 'user'
          message: string
          message_type: 'text' | 'system'
          device_info: string | null
          ip_address: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          sender_id: string
          role: 'admin' | 'user'
          message: string
          message_type?: 'text' | 'system'
          device_info?: string | null
          ip_address?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          sender_id?: string
          role?: 'admin' | 'user'
          message?: string
          message_type?: 'text' | 'system'
          device_info?: string | null
          ip_address?: string | null
          is_read?: boolean
          created_at?: string
        }
      }
      signatures: {
        Row: {
          id: string
          document_id: string
          user_id: string
          signature_url: string
          signature_data: string | null
          ip_address: string | null
          device_info: string | null
          user_agent: string | null
          geolocation: Json | null
          signed_at: string
          hash: string | null
          is_valid: boolean
        }
        Insert: {
          id?: string
          document_id: string
          user_id: string
          signature_url: string
          signature_data?: string | null
          ip_address?: string | null
          device_info?: string | null
          user_agent?: string | null
          geolocation?: Json | null
          signed_at?: string
          hash?: string | null
          is_valid?: boolean
        }
        Update: {
          id?: string
          document_id?: string
          user_id?: string
          signature_url?: string
          signature_data?: string | null
          ip_address?: string | null
          device_info?: string | null
          user_agent?: string | null
          geolocation?: Json | null
          signed_at?: string
          hash?: string | null
          is_valid?: boolean
        }
      }
      audit_logs: {
        Row: {
          id: string
          document_id: string | null
          actor_id: string | null
          role: 'admin' | 'user' | 'system' | null
          action: string
          details: string | null
          metadata: Json
          ip_address: string | null
          device_info: string | null
          created_at: string
        }
        Insert: {
          id?: string
          document_id?: string | null
          actor_id?: string | null
          role?: 'admin' | 'user' | 'system' | null
          action: string
          details?: string | null
          metadata?: Json
          ip_address?: string | null
          device_info?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string | null
          actor_id?: string | null
          role?: 'admin' | 'user' | 'system' | null
          action?: string
          details?: string | null
          metadata?: Json
          ip_address?: string | null
          device_info?: string | null
          created_at?: string
        }
      }
      document_versions: {
        Row: {
          id: string
          document_id: string
          version_number: number
          content: string
          data: Json
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          version_number: number
          content: string
          data?: Json
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          version_number?: number
          content?: string
          data?: Json
          created_by?: string
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          document_id: string | null
          title: string
          message: string
          type: 'info' | 'success' | 'warning' | 'error'
          is_read: boolean
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          document_id?: string | null
          title: string
          message: string
          type?: 'info' | 'success' | 'warning' | 'error'
          is_read?: boolean
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          document_id?: string | null
          title?: string
          message?: string
          type?: 'info' | 'success' | 'warning' | 'error'
          is_read?: boolean
          metadata?: Json
          created_at?: string
        }
      }
    }
    Views: {
      document_dashboard: {
        Row: {
          id: string
          title: string
          description: string | null
          status: string
          created_at: string
          updated_at: string
          admin_name: string
          admin_email: string
          user_name: string
          user_email: string
          template_name: string | null
          status_label: string
          status_color: string
          chat_count: number
          signature_count: number
          last_chat_activity: string | null
        }
      }
    }
    Functions: {
      get_unread_notification_count: {
        Args: {
          user_uuid: string
        }
        Returns: number
      }
      mark_notifications_read: {
        Args: {
          user_uuid: string
          document_uuid?: string
        }
        Returns: number
      }
      get_admin_document_stats: {
        Args: {
          admin_uuid: string
        }
        Returns: Json
      }
      get_user_document_stats: {
        Args: {
          user_uuid: string
        }
        Returns: Json
      }
      search_documents: {
        Args: {
          search_term: string
          user_uuid: string
          status_filter?: string
          limit_count?: number
          offset_count?: number
        }
        Returns: Array<{
          id: string
          title: string
          description: string | null
          status: string
          created_at: string
          updated_at: string
          admin_name: string
          user_name: string
        }>
      }
      get_recent_chat_messages: {
        Args: {
          document_uuid: string
          limit_count?: number
        }
        Returns: Array<{
          id: string
          message: string
          role: string
          sender_name: string
          created_at: string
          is_read: boolean
        }>
      }
      send_chat_message: {
        Args: {
          document_uuid: string
          message_text: string
          user_uuid: string
        }
        Returns: string
      }
      sign_document: {
        Args: {
          document_uuid: string
          signature_data: string
          user_uuid: string
          ip_address?: string
          device_info?: string
          user_agent?: string
        }
        Returns: boolean
      }
      create_document_from_template: {
        Args: {
          template_uuid: string
          user_uuid: string
          admin_uuid: string
          document_title: string
          document_description?: string
          document_data?: Json
        }
        Returns: string
      }
    }
    Enums: []
  }
}

// Additional TypeScript types for the application
export type UserRole = 'admin' | 'user'
export type DocumentStatus = 'draft' | 'pending' | 'signed' | 'cancelled'
export type MessageType = 'text' | 'system'
export type NotificationType = 'info' | 'success' | 'warning' | 'error'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar_url?: string | null
  phone?: string | null
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  owner_id: string
  name: string
  description?: string | null
  html_content: string
  merge_fields: MergeField[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MergeField {
  name: string
  label: string
  type: 'text' | 'textarea' | 'date' | 'time' | 'number' | 'select' | 'checkbox'
  options?: string[]
  required?: boolean
  default?: string | number | boolean
}

export interface Document {
  id: string
  template_id?: string | null
  admin_id: string
  user_id: string
  title: string
  description?: string | null
  data: Record<string, any>
  status: DocumentStatus
  final_pdf_url?: string | null
  final_pdf_hash?: string | null
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Chat {
  id: string
  document_id: string
  sender_id: string
  role: UserRole
  message: string
  message_type: MessageType
  device_info?: string | null
  ip_address?: string | null
  is_read: boolean
  created_at: string
}

export interface Signature {
  id: string
  document_id: string
  user_id: string
  signature_url: string
  signature_data?: string | null
  ip_address?: string | null
  device_info?: string | null
  user_agent?: string | null
  geolocation?: Record<string, any> | null
  signed_at: string
  hash?: string | null
  is_valid: boolean
}

export interface AuditLog {
  id: string
  document_id?: string | null
  actor_id?: string | null
  role?: UserRole | 'system' | null
  action: string
  details?: string | null
  metadata: Record<string, any>
  ip_address?: string | null
  device_info?: string | null
  created_at: string
}

export interface DocumentVersion {
  id: string
  document_id: string
  version_number: number
  content: string
  data: Record<string, any>
  created_by: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  document_id?: string | null
  title: string
  message: string
  type: NotificationType
  is_read: boolean
  metadata: Record<string, any>
  created_at: string
}

export interface DocumentDashboard extends Omit<Document, 'admin_id' | 'user_id' | 'template_id'> {
  admin_name: string
  admin_email: string
  user_name: string
  user_email: string
  template_name?: string | null
  status_label: string
  status_color: string
  chat_count: number
  signature_count: number
  last_chat_activity?: string | null
}

// Form types
export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  email: string
  password: string
  name: string
  role: UserRole
}

export interface TemplateForm {
  name: string
  description?: string
  html_content: string
  merge_fields: MergeField[]
}

export interface DocumentForm {
  template_id?: string
  user_id: string
  title: string
  description?: string
  data: Record<string, any>
}

export interface ChatMessage {
  text: string
  document_id: string
}

export interface SignatureData {
  signature: string // base64 image data
  document_id: string
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  limit: number
  hasMore: boolean
}

// Real-time subscription types
export type RealtimeEvent = {
  event: 'INSERT' | 'UPDATE' | 'DELETE'
  schema: string
  table: string
  commit_timestamp: string
  old?: Record<string, any>
  new?: Record<string, any>
}

export type DocumentRealtimeEvent = RealtimeEvent & {
  table: 'documents'
  new?: Partial<Document>
  old?: Partial<Document>
}

export type ChatRealtimeEvent = RealtimeEvent & {
  table: 'chats'
  new?: Partial<Chat>
  old?: Partial<Chat>
}

export type NotificationRealtimeEvent = RealtimeEvent & {
  table: 'notifications'
  new?: Partial<Notification>
  old?: Partial<Notification>
}