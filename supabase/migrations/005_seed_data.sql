-- Seed Data for Digital Signature Agreement Platform
-- This migration creates initial users, templates, and sample data for testing

-- Create sample admin user
INSERT INTO users (id, email, name, role)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@example.com',
    'System Administrator',
    'admin'
) ON CONFLICT (id) DO NOTHING;

-- Create sample users
INSERT INTO users (id, email, name, role)
VALUES
    ('00000000-0000-0000-0000-000000000002', 'john.doe@example.com', 'John Doe', 'user'),
    ('00000000-0000-0000-0000-000000000003', 'jane.smith@example.com', 'Jane Smith', 'user'),
    ('00000000-0000-0000-0000-000000000004', 'robert.johnson@example.com', 'Robert Johnson', 'admin'),
    ('00000000-0000-0000-0000-000000000005', 'maria.garcia@example.com', 'Maria Garcia', 'user')
ON CONFLICT (id) DO NOTHING;

-- Create sample templates
INSERT INTO templates (id, owner_id, name, description, html_content, merge_fields, is_active)
VALUES
    (
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001',
        'Employment Agreement',
        'Standard employment agreement template',
        '<html>
<head>
    <title>Employment Agreement</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .header { text-align: center; margin-bottom: 40px; }
        .section { margin: 20px 0; }
        .signature-area { margin-top: 60px; border-top: 1px solid #ccc; padding-top: 20px; }
        .field { background-color: #f0f0f0; padding: 2px 4px; border-radius: 3px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Employment Agreement</h1>
        <p>This agreement is made on {{TANGGAL}} between {{NAMA_PERUSAHAAN}} and {{NAMA_KARYAWAN}}</p>
    </div>

    <div class="section">
        <h2>Parties</h2>
        <p><strong>Employer:</strong> {{NAMA_PERUSAHAAN}}</p>
        <p><strong>Address:</strong> {{ALAMAT_PERUSAHAAN}}</p>
        <p><strong>Employee:</strong> {{NAMA_KARYAWAN}}</p>
        <p><strong>Address:</strong> {{ALAMAT_KARYAWAN}}</p>
        <p><strong>Position:</strong> {{JABATAN}}</p>
        <p><strong>Start Date:</strong> {{TANGGAL_MULAI}}</p>
    </div>

    <div class="section">
        <h2>Terms and Conditions</h2>
        <p>1. The employee agrees to perform the duties of {{JABATAN}} with due diligence and professionalism.</p>
        <p>2. The employment shall commence on {{TANGGAL_MULAI}} and continue until terminated according to the terms herein.</p>
        <p>3. The employee shall receive a salary of {{GAJAH}} per {{PERIODE_GAJAH}}.</p>
        <p>4. Working hours shall be {{JAM_KERJA}} per week, from {{WAKTU_MULAI}} to {{WAKTU_SELESAI}}.</p>
    </div>

    <div class="signature-area">
        <h2>Signatures</h2>
        <table style="width: 100%; margin-top: 40px;">
            <tr>
                <td style="width: 50%; text-align: center; vertical-align: top;">
                    <p><strong>Employer Signature:</strong></p>
                    <div style="height: 80px; border-bottom: 1px solid #ccc;"></div>
                    <p>{{NAMA_PERUSAHAAN}}</p>
                    <p>Date: ___________________</p>
                </td>
                <td style="width: 50%; text-align: center; vertical-align: top;">
                    <p><strong>Employee Signature:</strong></p>
                    <div style="height: 80px; border-bottom: 1px solid #ccc;"></div>
                    <p>{{NAMA_KARYAWAN}}</p>
                    <p>Date: ___________________</p>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>',
        '[
            {"name": "TANGGAL", "label": "Tanggal", "type": "date"},
            {"name": "NAMA_PERUSAHAAN", "label": "Nama Perusahaan", "type": "text"},
            {"name": "ALAMAT_PERUSAHAAN", "label": "Alamat Perusahaan", "type": "text"},
            {"name": "NAMA_KARYAWAN", "label": "Nama Karyawan", "type": "text"},
            {"name": "ALAMAT_KARYAWAN", "label": "Alamat Karyawan", "type": "text"},
            {"name": "JABATAN", "label": "Jabatan", "type": "text"},
            {"name": "TANGGAL_MULAI", "label": "Tanggal Mulai Kerja", "type": "date"},
            {"name": "GAJAH", "label": "Gaji", "type": "text"},
            {"name": "PERIODE_GAJAH", "label": "Periode Gaji", "type": "select", "options": ["bulan", "tahun"]},
            {"name": "JAM_KERJA", "label": "Jam Kerja per Minggu", "type": "number"},
            {"name": "WAKTU_MULAI", "label": "Waktu Mulai Kerja", "type": "time"},
            {"name": "WAKTU_SELESAI", "label": "Waktu Selesai Kerja", "type": "time"}
        ]'::jsonb,
        true
    ),
    (
        '00000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000001',
        'Non-Disclosure Agreement',
        'Standard NDA template for confidential information protection',
        '<html>
<head>
    <title>Non-Disclosure Agreement</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .header { text-align: center; margin-bottom: 40px; }
        .section { margin: 20px 0; }
        .signature-area { margin-top: 60px; border-top: 1px solid #ccc; padding-top: 20px; }
        .field { background-color: #f0f0f0; padding: 2px 4px; border-radius: 3px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Non-Disclosure Agreement</h1>
        <p>This agreement is made on {{TANGGAL}} between the parties identified below.</p>
    </div>

    <div class="section">
        <h2>Parties</h2>
        <p><strong>Disclosing Party:</strong> {{PIHAK_PENGUNGKAP}}</p>
        <p><strong>Address:</strong> {{ALAMAT_PIHAK_PENGUNGKAP}}</p>
        <p><strong>Receiving Party:</strong> {{PIHAK_PENERIMA}}</p>
        <p><strong>Address:</strong> {{ALAMAT_PIHAK_PENERIMA}}</p>
    </div>

    <div class="section">
        <h2>Confidential Information</h2>
        <p>The Disclosing Party agrees to disclose certain confidential information to the Receiving Party for the purpose of {{TUJUAN}}.</p>
        <p>The Receiving Party agrees to keep such information confidential and not to disclose it to any third party without the prior written consent of the Disclosing Party.</p>
        <p>This agreement shall remain in effect for {{MASA_BERLAKU}} years from the date of signing.</p>
    </div>

    <div class="signature-area">
        <h2>Signatures</h2>
        <table style="width: 100%; margin-top: 40px;">
            <tr>
                <td style="width: 50%; text-align: center; vertical-align: top;">
                    <p><strong>Disclosing Party:</strong></p>
                    <div style="height: 80px; border-bottom: 1px solid #ccc;"></div>
                    <p>{{PIHAK_PENGUNGKAP}}</p>
                    <p>Date: ___________________</p>
                </td>
                <td style="width: 50%; text-align: center; vertical-align: top;">
                    <p><strong>Receiving Party:</strong></p>
                    <div style="height: 80px; border-bottom: 1px solid #ccc;"></div>
                    <p>{{PIHAK_PENERIMA}}</p>
                    <p>Date: ___________________</p>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>',
        '[
            {"name": "TANGGAL", "label": "Tanggal", "type": "date"},
            {"name": "PIHAK_PENGUNGKAP", "label": "Pihak Pengungkap", "type": "text"},
            {"name": "ALAMAT_PIHAK_PENGUNGKAP", "label": "Alamat Pihak Pengungkap", "type": "text"},
            {"name": "PIHAK_PENERIMA", "label": "Pihak Penerima", "type": "text"},
            {"name": "ALAMAT_PIHAK_PENERIMA", "label": "Alamat Pihak Penerima", "type": "text"},
            {"name": "TUJUAN", "label": "Tujuan Pengungkapan", "type": "textarea"},
            {"name": "MASA_BERLAKU", "label": "Masa Berlaku (Tahun)", "type": "number"}
        ]'::jsonb,
        true
    ),
    (
        '00000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000004',
        'Service Agreement',
        'Service provider agreement template',
        '<html>
<head>
    <title>Service Agreement</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .header { text-align: center; margin-bottom: 40px; }
        .section { margin: 20px 0; }
        .signature-area { margin-top: 60px; border-top: 1px solid #ccc; padding-top: 20px; }
        .field { background-color: #f0f0f0; padding: 2px 4px; border-radius: 3px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Service Agreement</h1>
        <p>This service agreement is made on {{TANGGAL}} between {{NAMA_KLIEN}} and {{NAMA_PENYEDIA_LAYANAN}}</p>
    </div>

    <div class="section">
        <h2>Service Details</h2>
        <p><strong>Service Provider:</strong> {{NAMA_PENYEDIA_LAYANAN}}</p>
        <p><strong>Client:</strong> {{NAMA_KLIEN}}</p>
        <p><strong>Service Description:</strong> {{DESKRIPSI_LAYANAN}}</p>
        <p><strong>Service Period:</strong> From {{TANGGAL_MULAI}} to {{TANGGAL_SELESAI}}</p>
        <p><strong>Total Compensation:</strong> {{TOTAL_KOMPENSASI}}</p>
        <p><strong>Payment Terms:</strong> {{SYARAT_PEMBAYARAN}}</p>
    </div>

    <div class="section">
        <h2>Terms and Conditions</h2>
        <p>1. The service provider agrees to provide the services described above with professional care and skill.</p>
        <p>2. The client agrees to pay the compensation according to the payment terms specified.</p>
        <p>3. All work shall be completed by the end date specified unless mutually agreed upon in writing.</p>
        <p>4. Changes to the scope of work must be agreed upon in writing by both parties.</p>
    </div>

    <div class="signature-area">
        <h2>Signatures</h2>
        <table style="width: 100%; margin-top: 40px;">
            <tr>
                <td style="width: 50%; text-align: center; vertical-align: top;">
                    <p><strong>Client Signature:</strong></p>
                    <div style="height: 80px; border-bottom: 1px solid #ccc;"></div>
                    <p>{{NAMA_KLIEN}}</p>
                    <p>Date: ___________________</p>
                </td>
                <td style="width: 50%; text-align: center; vertical-align: top;">
                    <p><strong>Service Provider Signature:</strong></p>
                    <div style="height: 80px; border-bottom: 1px solid #ccc;"></div>
                    <p>{{NAMA_PENYEDIA_LAYANAN}}</p>
                    <p>Date: ___________________</p>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>',
        '[
            {"name": "TANGGAL", "label": "Tanggal", "type": "date"},
            {"name": "NAMA_KLIEN", "label": "Nama Klien", "type": "text"},
            {"name": "NAMA_PENYEDIA_LAYANAN", "label": "Nama Penyedia Layanan", "type": "text"},
            {"name": "DESKRIPSI_LAYANAN", "label": "Deskripsi Layanan", "type": "textarea"},
            {"name": "TANGGAL_MULAI", "label": "Tanggal Mulai", "type": "date"},
            {"name": "TANGGAL_SELESAI", "label": "Tanggal Selesai", "type": "date"},
            {"name": "TOTAL_KOMPENSASI", "label": "Total Kompensasi", "type": "text"},
            {"name": "SYARAT_PEMBAYARAN", "label": "Syarat Pembayaran", "type": "textarea"}
        ]'::jsonb,
        true
    )
ON CONFLICT (id) DO NOTHING;

-- Create sample documents
INSERT INTO documents (id, template_id, admin_id, user_id, title, description, data, status)
VALUES
    (
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000002',
        'Employment Agreement - John Doe',
        'Standard employment agreement for John Doe as Software Developer',
        '{
            "TANGGAL": "2024-01-15",
            "NAMA_PERUSAHAAN": "Tech Solutions Inc.",
            "ALAMAT_PERUSAHAAN": "123 Business Ave, Tech City, TC 12345",
            "NAMA_KARYAWAN": "John Doe",
            "ALAMAT_KARYAWAN": "456 Developer St, Code City, CC 67890",
            "JABATAN": "Software Developer",
            "TANGGAL_MULAI": "2024-02-01",
            "GAJAH": "$75,000",
            "PERIODE_GAJAH": "tahun",
            "JAM_KERJA": "40",
            "WAKTU_MULAI": "09:00",
            "WAKTU_SELESAI": "17:00"
        }'::jsonb,
        'pending'
    ),
    (
        '00000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000003',
        'NDA - Project Collaboration',
        'Non-disclosure agreement for project collaboration',
        '{
            "TANGGAL": "2024-01-20",
            "PIHAK_PENGUNGKAP": "Tech Solutions Inc.",
            "ALAMAT_PIHAK_PENGUNGKAP": "123 Business Ave, Tech City, TC 12345",
            "PIHAK_PENERIMA": "Jane Smith",
            "ALAMAT_PIHAK_PENERIMA": "789 Consultant Rd, Advisory City, AC 11111",
            "TUJUAN": "Project collaboration for software development initiative",
            "MASA_BERLAKU": "5"
        }'::jsonb,
        'draft'
    ),
    (
        '00000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000004',
        '00000000-0000-0000-0000-000000000005',
        'Service Agreement - Website Development',
        'Website development service agreement',
        '{
            "TANGGAL": "2024-01-10",
            "NAMA_KLIEN": "Global Marketing Corp",
            "NAMA_PENYEDIA_LAYANAN": "Robert Johnson Web Services",
            "DESKRIPSI_LAYANAN": "Design and develop responsive e-commerce website with payment integration",
            "TANGGAL_MULAI": "2024-02-01",
            "TANGGAL_SELESAI": "2024-05-31",
            "TOTAL_KOMPENSASI": "$25,000",
            "SYARAT_PEMBAYARAN": "50% upfront, 50% upon completion"
        }'::jsonb,
        'signed'
    )
ON CONFLICT (id) DO NOTHING;

-- Create sample document versions
INSERT INTO document_versions (document_id, version_number, content, created_by)
SELECT
    d.id,
    1,
    t.html_content,
    d.admin_id
FROM documents d
JOIN templates t ON d.template_id = t.id
WHERE d.id IN (
    '00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000003'
)
ON CONFLICT DO NOTHING;

-- Create sample chat messages
INSERT INTO chats (document_id, sender_id, role, message, message_type)
VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin', 'Hi John, I have prepared your employment agreement. Please review it carefully and let me know if you have any questions.', 'text'),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'user', 'Thank you! I have reviewed the agreement. The terms look good, but I have one question about the working hours.', 'text'),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin', 'Of course! What would you like to know about the working hours?', 'text'),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'user', 'Is there flexibility in the schedule? Some days I may need to start earlier or work from home.', 'text'),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin', 'Yes, we offer flexible working arrangements. We can discuss specific arrangements during your onboarding. Feel free to sign the agreement and we can discuss the details further.', 'text'),
    ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'admin', 'Maria, I have completed the website development project. Please review and sign the completion agreement.', 'text'),
    ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005', 'user', 'Excellent! The website looks fantastic. I will sign the agreement right away. Thank you for the great work!', 'text')
ON CONFLICT DO NOTHING;

-- Create sample signatures for signed document
INSERT INTO signatures (id, document_id, user_id, signature_url, ip_address, device_info, signed_at, hash)
VALUES
    (
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000005',
        'signatures/00000000-0000-0000-0000-000000000003/signature_maria.png',
        '192.168.1.100',
        'Chrome on Windows 10',
        '2024-01-25 14:30:00 UTC',
        'abc123def456789'
    )
ON CONFLICT DO NOTHING;

-- Create sample audit logs
INSERT INTO audit_logs (document_id, actor_id, role, action, details, metadata)
VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin', 'document_created', 'Employment Agreement created from template', '{"template_id": "00000000-0000-0000-0000-000000000001"}'),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin', 'document_sent', 'Document sent to John Doe for signature', '{"user_email": "john.doe@example.com"}'),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'user', 'document_viewed', 'Document viewed by user', '{"ip_address": "192.168.1.101"}'),
    ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'admin', 'document_created', 'Service Agreement created', '{"template_id": "00000000-0000-0000-0000-000000000003"}'),
    ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005', 'user', 'document_signed', 'Document signed by Maria Garcia', '{"signature_id": "00000000-0000-0000-0000-000000000001"}')
ON CONFLICT DO NOTHING;

-- Create sample notifications
INSERT INTO notifications (user_id, document_id, title, message, type, is_read)
VALUES
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'New Document', 'You have a new employment agreement to review and sign', 'info', false),
    ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'Document Ready', 'Your NDA is ready for review', 'info', false),
    ('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', 'Document Signed', 'Service Agreement has been signed', 'success', true),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Document Signed', 'Service Agreement signed by client', 'success', true)
ON CONFLICT DO NOTHING;