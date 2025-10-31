/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_DEV_MODE: string
  readonly VITE_ENABLE_DEBUG: string
  readonly DEV: string
  readonly PROD: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
