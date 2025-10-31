-- Storage Setup for Digital Signature Agreement Platform
-- This migration sets up storage buckets for signatures and PDFs with appropriate security policies

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'signatures',
    'signatures',
    false, -- Private bucket
    5242880, -- 5MB limit
    ARRAY['image/png', 'image/jpeg', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'documents',
    'documents',
    false, -- Private bucket
    10485760, -- 10MB limit
    ARRAY['application/pdf']
) ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'templates',
    'templates',
    false, -- Private bucket
    1048576, -- 1MB limit for template assets
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'text/plain', 'text/html']
) ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Signatures bucket policies
-- Users can upload signatures for documents assigned to them
CREATE POLICY "Users can upload signatures for assigned documents" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'signatures' AND
        auth.uid()::text = (storage.foldername(name))[1] AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id::text = (storage.foldername(name))[1]
            AND d.user_id = auth.uid()
            AND d.status = 'pending'
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Admins can view signatures for their documents
CREATE POLICY "Admins can view signatures for own documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'signatures' AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id::text = (storage.foldername(name))[1]
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can view their own signatures
CREATE POLICY "Users can view own signatures" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'signatures' AND
        auth.uid()::text = (storage.foldername(name))[1] AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id::text = (storage.foldername(name))[1]
            AND d.user_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Documents bucket policies
-- Admins can upload final PDFs for their documents
CREATE POLICY "Admins can upload PDFs for own documents" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'documents' AND
        auth.uid()::text = (storage.foldername(name))[1] AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id::text = (storage.foldername(name))[1]
            AND d.admin_id = auth.uid()
            AND d.status = 'signed'
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Admins can view PDFs for their documents
CREATE POLICY "Admins can view PDFs for own documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents' AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id::text = (storage.foldername(name))[1]
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can view PDFs for assigned documents
CREATE POLICY "Users can view PDFs for assigned documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents' AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id::text = (storage.foldername(name))[1]
            AND d.user_id = auth.uid()
            AND d.status = 'signed'
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Templates bucket policies
-- Template owners can upload assets for their templates
CREATE POLICY "Template owners can upload template assets" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'templates' AND
        auth.uid()::text = (storage.foldername(name))[1] AND
        EXISTS (
            SELECT 1 FROM templates t
            WHERE t.owner_id::text = (storage.foldername(name))[1]
            AND t.owner_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Template owners can view their template assets
CREATE POLICY "Template owners can view template assets" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'templates' AND
        auth.uid()::text = (storage.foldername(name))[1] AND
        EXISTS (
            SELECT 1 FROM templates t
            WHERE t.owner_id::text = (storage.foldername(name))[1]
            AND t.owner_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Create storage helper functions
CREATE OR REPLACE FUNCTION storage.foldername(path text)
RETURNS text[]
LANGUAGE sql
AS $$
    SELECT string_to_array(path, '/');
$$;

-- Create function to generate signature file path
CREATE OR REPLACE FUNCTION generate_signature_path(user_id uuid, document_id uuid, filename text)
RETURNS text
LANGUAGE sql
AS $$
    SELECT user_id::text || '/' || document_id::text || '/' || filename;
$$;

-- Create function to generate document PDF path
CREATE OR REPLACE FUNCTION generate_document_path(document_id uuid, filename text)
RETURNS text
LANGUAGE sql
AS $$
    SELECT document_id::text || '/' || filename;
$$;

-- Create function to generate template asset path
CREATE OR REPLACE FUNCTION generate_template_path(template_id uuid, filename text)
RETURNS text
LANGUAGE sql
AS $$
    SELECT template_id::text || '/' || filename;
$$;

-- Create function to check if user can access document
CREATE OR REPLACE FUNCTION can_access_document(document_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
    BEGIN
        RETURN EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_uuid
            AND (
                (d.admin_id = user_uuid AND EXISTS (SELECT 1 FROM users WHERE id = user_uuid AND role = 'admin'))
                OR
                (d.user_id = user_uuid AND EXISTS (SELECT 1 FROM users WHERE id = user_uuid AND role = 'user'))
            )
        );
    END;
$$;

-- Create function to check if user can sign document
CREATE OR REPLACE FUNCTION can_sign_document(document_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
    BEGIN
        RETURN EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_uuid
            AND d.user_id = user_uuid
            AND d.status = 'pending'
            AND EXISTS (SELECT 1 FROM users WHERE id = user_uuid AND role = 'user')
        );
    END;
$$;

-- Create function to log storage activities
CREATE OR REPLACE FUNCTION log_storage_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (actor_id, role, action, details, metadata)
        VALUES (
            auth.uid(),
            CASE
                WHEN EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin') THEN 'admin'
                WHEN EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user') THEN 'user'
                ELSE 'system'
            END,
            'file_uploaded',
            format('File uploaded to %s bucket: %s', NEW.bucket_id, NEW.name),
            json_build_object(
                'bucket_id', NEW.bucket_id,
                'file_name', NEW.name,
                'file_size', NEW.size,
                'mime_type', NEW.metadata->>'mimetype'
            )
        );
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$;

-- Create trigger for storage activity logging
CREATE TRIGGER log_storage_activity_trigger
    AFTER INSERT ON storage.objects
    FOR EACH ROW EXECUTE FUNCTION log_storage_activity();