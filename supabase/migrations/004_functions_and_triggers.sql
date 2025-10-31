-- Advanced Functions and Triggers for Digital Signature Agreement Platform
-- This migration creates utility functions, real-time functions, and advanced triggers

-- Create function to get user's unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(user_uuid uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT COUNT(*)::integer
    FROM notifications
    WHERE user_id = user_uuid AND is_read = false;
$$;

-- Create function to mark notifications as read
CREATE OR REPLACE FUNCTION mark_notifications_read(user_uuid uuid, document_uuid uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    updated_count integer;
BEGIN
    IF document_uuid IS NOT NULL THEN
        UPDATE notifications
        SET is_read = true
        WHERE user_id = user_uuid
        AND document_id = document_uuid
        AND is_read = false;
    ELSE
        UPDATE notifications
        SET is_read = true
        WHERE user_id = user_uuid
        AND is_read = false;
    END IF;

    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$;

-- Create function to get document statistics for admin
CREATE OR REPLACE FUNCTION get_admin_document_stats(admin_uuid uuid)
RETURNS json
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT json_build_object(
        'total_documents', (SELECT COUNT(*) FROM documents WHERE admin_id = admin_uuid),
        'draft_documents', (SELECT COUNT(*) FROM documents WHERE admin_id = admin_uuid AND status = 'draft'),
        'pending_documents', (SELECT COUNT(*) FROM documents WHERE admin_id = admin_uuid AND status = 'pending'),
        'signed_documents', (SELECT COUNT(*) FROM documents WHERE admin_id = admin_uuid AND status = 'signed'),
        'cancelled_documents', (SELECT COUNT(*) FROM documents WHERE admin_id = admin_uuid AND status = 'cancelled'),
        'total_templates', (SELECT COUNT(*) FROM templates WHERE owner_id = admin_uuid),
        'active_templates', (SELECT COUNT(*) FROM templates WHERE owner_id = admin_uuid AND is_active = true)
    );
$$;

-- Create function to get user's document statistics
CREATE OR REPLACE FUNCTION get_user_document_stats(user_uuid uuid)
RETURNS json
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT json_build_object(
        'total_documents', (SELECT COUNT(*) FROM documents WHERE user_id = user_uuid),
        'pending_documents', (SELECT COUNT(*) FROM documents WHERE user_id = user_uuid AND status = 'pending'),
        'signed_documents', (SELECT COUNT(*) FROM documents WHERE user_id = user_uuid AND status = 'signed'),
        'unread_notifications', get_unread_notification_count(user_uuid)
    );
$$;

-- Create function to search documents
CREATE OR REPLACE FUNCTION search_documents(
    search_term text,
    user_uuid uuid,
    status_filter text DEFAULT NULL,
    limit_count integer DEFAULT 20,
    offset_count integer DEFAULT 0
)
RETURNS TABLE (
    id uuid,
    title text,
    description text,
    status text,
    created_at timestamptz,
    updated_at timestamptz,
    admin_name text,
    user_name text
)
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT
        d.id,
        d.title,
        d.description,
        d.status,
        d.created_at,
        d.updated_at,
        u_admin.name as admin_name,
        u_user.name as user_name
    FROM documents d
    JOIN users u_admin ON d.admin_id = u_admin.id
    JOIN users u_user ON d.user_id = u_user.id
    WHERE (
        (d.admin_id = user_uuid AND EXISTS (SELECT 1 FROM users WHERE id = user_uuid AND role = 'admin'))
        OR
        (d.user_id = user_uuid AND EXISTS (SELECT 1 FROM users WHERE id = user_uuid AND role = 'user'))
    )
    AND (
        search_term IS NULL OR
        search_term = '' OR
        ILIKE(d.title, '%' || search_term || '%') OR
        ILIKE(d.description, '%' || search_term || '%')
    )
    AND (
        status_filter IS NULL OR
        d.status = status_filter
    )
    ORDER BY d.updated_at DESC
    LIMIT limit_count
    OFFSET offset_count;
$$;

-- Create function to get recent chat messages
CREATE OR REPLACE FUNCTION get_recent_chat_messages(document_uuid uuid, limit_count integer DEFAULT 50)
RETURNS TABLE (
    id uuid,
    message text,
    role text,
    sender_name text,
    created_at timestamptz,
    is_read boolean
)
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT
        c.id,
        c.message,
        c.role,
        u.name as sender_name,
        c.created_at,
        c.is_read
    FROM chats c
    JOIN users u ON c.sender_id = u.id
    WHERE c.document_id = document_uuid
    ORDER BY c.created_at ASC
    LIMIT limit_count;
$$;

-- Create function to send chat message
CREATE OR REPLACE FUNCTION send_chat_message(
    document_uuid uuid,
    message_text text,
    user_uuid uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_role text;
    new_chat_id uuid;
BEGIN
    -- Get user role
    SELECT role INTO user_role FROM users WHERE id = user_uuid;

    -- Verify user can access this document
    IF NOT can_access_document(document_uuid, user_uuid) THEN
        RAISE EXCEPTION 'User cannot access this document';
    END IF;

    -- Create chat message
    INSERT INTO chats (document_id, sender_id, role, message)
    VALUES (document_uuid, user_uuid, user_role, message_text)
    RETURNING id INTO new_chat_id;

    -- Log activity
    INSERT INTO audit_logs (document_id, actor_id, role, action, details)
    VALUES (document_uuid, user_uuid, user_role, 'chat_message_sent',
            format('Chat message sent: %s', LEFT(message_text, 100)));

    RETURN new_chat_id;
END;
$$;

-- Create function to sign document
CREATE OR REPLACE FUNCTION sign_document(
    document_uuid uuid,
    signature_data text,
    user_uuid uuid,
    ip_address text DEFAULT NULL,
    device_info text DEFAULT NULL,
    user_agent text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    signature_url text;
    signature_hash text;
    new_signature_id uuid;
BEGIN
    -- Verify user can sign this document
    IF NOT can_sign_document(document_uuid, user_uuid) THEN
        RAISE EXCEPTION 'User cannot sign this document';
    END IF;

    -- Generate signature hash
    signature_hash := encode(sha256(signature_data::bytea), 'hex');

    -- Create signature record (signature_url will be updated after file upload)
    INSERT INTO signatures (
        document_id, user_id, signature_data, ip_address,
        device_info, user_agent, hash
    )
    VALUES (
        document_uuid, user_uuid, signature_data, ip_address,
        device_info, user_agent, signature_hash
    )
    RETURNING id INTO new_signature_id;

    -- Update document status
    UPDATE documents
    SET status = 'signed', updated_at = NOW()
    WHERE id = document_uuid;

    -- Create notification for admin
    INSERT INTO notifications (user_id, document_id, title, message, type)
    SELECT
        admin_id,
        document_uuid,
        'Document Signed',
        format('Document "%s" has been signed by %s', title,
               (SELECT name FROM users WHERE id = user_uuid)),
        'success'
    FROM documents
    WHERE id = document_uuid;

    -- Log activity
    INSERT INTO audit_logs (document_id, actor_id, role, action, details, metadata)
    VALUES (
        document_uuid, user_uuid, 'user', 'document_signed',
        format('Document signed by user %s', user_uuid),
        json_build_object('signature_id', new_signature_id, 'ip_address', ip_address, 'device_info', device_info)
    );

    RETURN true;
END;
$$;

-- Create function to create document from template
CREATE OR REPLACE FUNCTION create_document_from_template(
    template_uuid uuid,
    user_uuid uuid,
    admin_uuid uuid,
    document_title text,
    document_description text DEFAULT NULL,
    document_data jsonb DEFAULT '{}'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_document_id uuid;
BEGIN
    -- Verify admin owns the template
    IF NOT EXISTS (
        SELECT 1 FROM templates
        WHERE id = template_uuid AND owner_id = admin_uuid AND is_active = true
    ) THEN
        RAISE EXCEPTION 'Template not found or not accessible';
    END IF;

    -- Create document
    INSERT INTO documents (
        template_id, admin_id, user_id, title, description, data, status
    )
    VALUES (
        template_uuid, admin_uuid, user_uuid, document_title,
        document_description, document_data, 'draft'
    )
    RETURNING id INTO new_document_id;

    -- Create initial document version
    INSERT INTO document_versions (
        document_id, version_number, content, created_by
    )
    SELECT
        new_document_id,
        1,
        html_content,
        admin_uuid
    FROM templates
    WHERE id = template_uuid;

    -- Log activity
    INSERT INTO audit_logs (document_id, actor_id, role, action, details, metadata)
    VALUES (
        new_document_id, admin_uuid, 'admin', 'document_created_from_template',
        format('Document created from template %s', template_uuid),
        json_build_object('template_id', template_uuid, 'user_id', user_uuid)
    );

    RETURN new_document_id;
END;
$$;

-- Create trigger to automatically mark chat messages as read when document is accessed
CREATE OR REPLACE FUNCTION mark_chat_messages_read()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- This function would be called when a document is accessed
    -- Mark unread chat messages from the other role as read
    UPDATE chats
    SET is_read = true
    WHERE document_id = NEW.id
    AND role != (SELECT role FROM users WHERE id = auth.uid())
    AND is_read = false;

    RETURN NEW;
END;
$$;

-- Create trigger for notification management when document status changes
CREATE OR REPLACE FUNCTION handle_document_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- If document is being signed
    IF OLD.status = 'pending' AND NEW.status = 'signed' THEN
        -- Create notification for admin
        INSERT INTO notifications (user_id, document_id, title, message, type)
        SELECT
            admin_id,
            NEW.id,
            'Document Signed',
            format('Document "%s" has been signed', NEW.title),
            'success'
        FROM documents
        WHERE id = NEW.id;

        -- Log activity
        INSERT INTO audit_logs (document_id, role, action, details)
        VALUES (NEW.id, 'system', 'document_signed_automatically',
                format('Document %s status changed to signed', NEW.id));
    END IF;

    -- If document is being cancelled
    IF OLD.status != 'cancelled' AND NEW.status = 'cancelled' THEN
        -- Create notification for user if cancelled by admin
        IF auth.uid() = NEW.admin_id THEN
            INSERT INTO notifications (user_id, document_id, title, message, type)
            VALUES (
                NEW.user_id,
                NEW.id,
                'Document Cancelled',
                format('Document "%s" has been cancelled', NEW.title),
                'warning'
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- Create trigger for document status changes
CREATE TRIGGER handle_document_status_change_trigger
    AFTER UPDATE ON documents
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION handle_document_status_change();

-- Create view for document dashboard
CREATE OR REPLACE VIEW document_dashboard AS
SELECT
    d.id,
    d.title,
    d.description,
    d.status,
    d.created_at,
    d.updated_at,
    u_admin.name as admin_name,
    u_admin.email as admin_email,
    u_user.name as user_name,
    u_user.email as user_email,
    t.name as template_name,
    CASE
        WHEN d.status = 'draft' THEN 'Draft'
        WHEN d.status = 'pending' THEN 'Pending Signature'
        WHEN d.status = 'signed' THEN 'Signed'
        WHEN d.status = 'cancelled' THEN 'Cancelled'
    END as status_label,
    CASE
        WHEN d.status = 'draft' THEN 'gray'
        WHEN d.status = 'pending' THEN 'yellow'
        WHEN d.status = 'signed' THEN 'green'
        WHEN d.status = 'cancelled' THEN 'red'
    END as status_color,
    (SELECT COUNT(*) FROM chats WHERE document_id = d.id) as chat_count,
    (SELECT COUNT(*) FROM signatures WHERE document_id = d.id) as signature_count,
    (SELECT MAX(created_at) FROM chats WHERE document_id = d.id) as last_chat_activity
FROM documents d
JOIN users u_admin ON d.admin_id = u_admin.id
JOIN users u_user ON d.user_id = u_user.id
LEFT JOIN templates t ON d.template_id = t.id;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
GRANT SELECT ON document_dashboard TO authenticated;