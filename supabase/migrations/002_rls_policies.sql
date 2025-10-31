-- Row Level Security Policies for Digital Signature Agreement Platform
-- These policies ensure that admins can only access their own documents and users can only access documents assigned to them

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users table policies
-- Users can see their own profile
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile (except role)
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id AND role = (SELECT role FROM users WHERE id = auth.uid()));

-- Only admins can insert new users (if needed) or service role
CREATE POLICY "Only service role can insert users" ON users
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Templates table policies
-- Template owners can view their own templates
CREATE POLICY "Template owners can view own templates" ON templates
    FOR SELECT USING (auth.uid() = owner_id);

-- Template owners can create templates
CREATE POLICY "Template owners can create templates" ON templates
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Template owners can update their own templates
CREATE POLICY "Template owners can update own templates" ON templates
    FOR UPDATE USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

-- Template owners can delete their own templates
CREATE POLICY "Template owners can delete own templates" ON templates
    FOR DELETE USING (auth.uid() = owner_id);

-- Documents table policies
-- Admins can view documents they created
CREATE POLICY "Admins can view own documents" ON documents
    FOR SELECT USING (
        auth.uid() = admin_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    );

-- Users can view documents assigned to them
CREATE POLICY "Users can view assigned documents" ON documents
    FOR SELECT USING (
        auth.uid() = user_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
    );

-- Admins can create documents
CREATE POLICY "Admins can create documents" ON documents
    FOR INSERT WITH CHECK (
        auth.uid() = admin_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    );

-- Admins can update documents they created
CREATE POLICY "Admins can update own documents" ON documents
    FOR UPDATE USING (
        auth.uid() = admin_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    ) WITH CHECK (
        auth.uid() = admin_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    );

-- Users can update document status (signing)
CREATE POLICY "Users can update assigned document status" ON documents
    FOR UPDATE USING (
        auth.uid() = user_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user') AND
        status = 'pending'
    ) WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user') AND
        (status = 'signed' OR status = 'pending')
    );

-- Chats table policies
-- Admins can view chats for their documents
CREATE POLICY "Admins can view own document chats" ON chats
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = chats.document_id
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can view chats for documents assigned to them
CREATE POLICY "Users can view assigned document chats" ON chats
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = chats.document_id
            AND d.user_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Admins can create chats in their documents
CREATE POLICY "Admins can create chats in own documents" ON chats
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id AND
        role = 'admin' AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_id
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can create chats in assigned documents
CREATE POLICY "Users can create chats in assigned documents" ON chats
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id AND
        role = 'user' AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_id
            AND d.user_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Signatures table policies
-- Admins can view signatures for their documents
CREATE POLICY "Admins can view own document signatures" ON signatures
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = signatures.document_id
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can view their own signatures
CREATE POLICY "Users can view own signatures" ON signatures
    FOR SELECT USING (
        auth.uid() = user_id AND
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
    );

-- Users can create signatures for assigned documents
CREATE POLICY "Users can create signatures for assigned documents" ON signatures
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_id
            AND d.user_id = auth.uid()
            AND d.status = 'pending'
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Audit logs table policies
-- Admins can view audit logs for their documents
CREATE POLICY "Admins can view own document audit logs" ON audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = audit_logs.document_id
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can view audit logs for assigned documents
CREATE POLICY "Users can view assigned document audit logs" ON audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = audit_logs.document_id
            AND d.user_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- System can insert audit logs
CREATE POLICY "System can insert audit logs" ON audit_logs
    FOR INSERT WITH CHECK (role = 'system' OR auth.role() = 'service_role');

-- Document versions table policies
-- Admins can view versions of their documents
CREATE POLICY "Admins can view own document versions" ON document_versions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_versions.document_id
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Users can view versions of assigned documents
CREATE POLICY "Users can view assigned document versions" ON document_versions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_versions.document_id
            AND d.user_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'user')
        )
    );

-- Admins can create versions for their documents
CREATE POLICY "Admins can create versions for own documents" ON document_versions
    FOR INSERT WITH CHECK (
        auth.uid() = created_by AND
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_id
            AND d.admin_id = auth.uid()
            AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
        )
    );

-- Notifications table policies
-- Users can view their own notifications
CREATE POLICY "Users can view own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications" ON notifications
    FOR DELETE USING (auth.uid() = user_id);

-- System can create notifications
CREATE POLICY "System can create notifications" ON notifications
    FOR INSERT WITH CHECK (auth.role() = 'service_role');