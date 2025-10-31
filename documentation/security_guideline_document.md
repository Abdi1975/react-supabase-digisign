# Security Guidelines for react-supabase-digisign

This document defines the security principles and best practices for the **react-supabase-digisign** application—“Website Surat Perjanjian dengan Tanda Tangan Digital.” It covers authentication, input validation, data protection, API security, web hygiene, infrastructure hardening, dependency management, and operations, ensuring a robust, defense-in-depth posture.

---

## 1. Authentication & Access Control

### 1.1 Supabase Auth Integration
- Use Supabase Auth for email/password login and JWT issuance.
- Enforce secure password hashing (bcrypt/Argon2) with per-user salts.
- Do not allow the `none` JWT algorithm. Validate signatures, `exp`, `aud`, and `iss`.

### 1.2 Strong Password Policy
- Minimum length: 12 characters.
- Require uppercase, lowercase, digits, and symbols.
- Prevent reuse of last 5 passwords; enforce periodic rotation in high-risk contexts.

### 1.3 Session & Token Management
- Issue short-lived JWTs (e.g., 15 min) plus refresh tokens with secure storage.
- Securely store refresh tokens in HttpOnly, Secure, SameSite=strict cookies.
- On logout or password change, revoke refresh tokens and invalidate sessions.
- Protect against session fixation by regenerating tokens on privilege changes.

### 1.4 Role-Based Access Control (RBAC) & RLS
- Define `admin` and `user` roles in Supabase;
- Implement Supabase Row Level Security (RLS) policies to restrict table access:
  - Users can only select/insert/update their own documents, chats, and signatures.
  - Admins have scoped oversight (e.g., read all documents, manage templates).
- Enforce authorization checks server-side for every sensitive operation.

### 1.5 Multi-Factor Authentication (MFA)
- Offer optional TOTP-based MFA for Admins.
- Prompt for MFA on high-risk operations (role changes, template deletion).

---

## 2. Input Handling & Output Encoding

### 2.1 Server-Side Validation
- Mirror all client-side Zod schemas on the server or edge function.
- Reject invalid or unexpected fields explicitly; never assume safe defaults.

### 2.2 Prevent Injection Attacks
- Use Supabase’s parameterized queries or prepared statements; avoid string interpolation.
- Sanitize JSON/XML payloads; reject embedded scripts or dangerous markup.

### 2.3 Cross-Site Scripting (XSS)
- Contextually encode all dynamic data in JSX (`dangerouslySetInnerHTML` only if sanitized by a vetted HTML sanitizer).
- Implement a strict Content Security Policy:
  ```
  Content-Security-Policy: default-src 'self';
    script-src 'self' https://cdn.jsdelivr.net;   
    style-src 'self' 'unsafe-inline';
    img-src 'self' data:;
    frame-ancestors 'none';
  ```

### 2.4 Template Injection
- When rendering user-defined templates, disallow arbitrary code execution.
- Escape merge fields; if using a templating engine, whitelist only safe constructs.

### 2.5 Open Redirects
- Validate all redirection targets against an allow-list of internal routes.

---

## 3. Secure File Uploads

- Restrict uploads to image MIME types (`image/png`, `image/jpeg`) for signatures and `.pdf` for documents.
- Enforce maximum file size (e.g., 5 MB for signature images, 10 MB for PDFs).
- Generate random filenames; store outside public web root or behind signed URLs.
- Scan uploads for malware using an antivirus API.
- Validate paths to prevent directory traversal.

---

## 4. Data Protection & Privacy

### 4.1 Encryption
- Enforce TLS 1.2+ for all client-server and server-database traffic.
- At rest, rely on Supabase-managed database encryption (AES-256).

### 4.2 Secret Management
- Do **not** hardcode Supabase keys or secrets. Use an encrypted secrets manager (e.g., AWS Secrets Manager).
- Load secrets only at runtime; restrict environment variable scope.

### 4.3 Logging & Sensitive Data
- Avoid logging PII, passwords, JWTs, or internal stack traces.
- Sanitize logs; implement redaction for email addresses and user identifiers.

### 4.4 Database Credentials & Permissions
- Use a read-only database role for query-only operations.
- Grant least privilege: separate roles for reads, writes, and admin tasks.

---

## 5. API & Service Security

### 5.1 HTTPS Everywhere
- Redirect all HTTP traffic to HTTPS.
- HSTS header with `max-age=63072000; includeSubDomains; preload`.

### 5.2 Rate Limiting & Throttling
- Protect login, registration, and chat endpoints with per-IP and per-user rate limits.
- Return `429 Too Many Requests` when thresholds exceeded.

### 5.3 CORS Policy
- Allow only trusted origins (your front-end domain); disallow `*`.
- Restrict methods to `GET, POST, PUT, DELETE` as needed.
- Enable `Access-Control-Allow-Credentials: true` for cookies.

### 5.4 API Versioning
- Prefix routes with `/v1/`; plan deprecation and upgrades for breaking changes.

### 5.5 Minimal Data Exposure
- Tailor response payloads to include only necessary fields.
- Never return internal IDs or debug flags.

---

## 6. Web Application Security Hygiene

### 6.1 CSRF Protection
- For state-changing operations (POST, PUT, DELETE), require anti-CSRF tokens in request headers or body.

### 6.2 Security Headers
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: no-referrer-when-downgrade

### 6.3 Secure Cookies
- Set `HttpOnly`, `Secure`, and `SameSite=Strict` for session and csrf tokens.

### 6.4 Clickjacking Mitigation
- Use `frame-ancestors 'none'` in CSP or `X-Frame-Options: DENY`.

### 6.5 Client Storage
- Avoid storing tokens or PII in `localStorage`/`sessionStorage`.

### 6.6 Subresource Integrity (SRI)
- When loading critical scripts or styles from CDNs, include SRI hashes.

---

## 7. Infrastructure & Configuration Management

### 7.1 Server Hardening
- Disable unused services and open ports.
- Enforce OS and dependency updates via a patch management process.

### 7.2 Default Credentials
- Rotate all default passwords; enforce strong passphrases on any admin consoles.

### 7.3 TLS Configuration
- Disable legacy protocols (SSLv3, TLS 1.0/1.1).
- Prefer ECDHE-based cipher suites (e.g., `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384`).

### 7.4 File System Permissions
- Limit write access to application directories; use non-root users.

### 7.5 Disable Debug in Prod
- Remove source maps, debug endpoints, and verbose error pages in production.

---

## 8. Dependency Management

- Maintain a `package-lock.json` or `yarn.lock` for deterministic builds.
- Vet third-party libraries; prefer well-maintained packages.
- Integrate SCA tools (e.g., Dependabot, Snyk) to detect vulnerabilities.
- Periodically review and update dependencies to patched versions.

---

## 9. Monitoring, Incident Response & Compliance

- Implement centralized logging and alerting for authentication failures, RLS denials, and rate-limit events.
- Define an incident response plan: triage, contain, eradicate, recover.
- Ensure PII handling complies with GDPR/CCPA: data subject access requests, right to erasure.

---

# Conclusion
By systematically applying these guidelines, **react-supabase-digisign** will meet industry-standard security requirements, protecting user data and ensuring application resilience. Regularly review and update policies as the threat landscape evolves.