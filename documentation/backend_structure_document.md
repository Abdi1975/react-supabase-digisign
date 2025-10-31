# Backend Structure Document

This document outlines the complete backend setup for the “Website Surat Perjanjian dengan Tanda Tangan Digital” project. It covers architecture, databases, APIs, hosting, infrastructure, security, and maintenance in everyday language.

## 1. Backend Architecture

**Overview**  
We rely on Supabase as our main Backend-as-a-Service (BaaS). Supabase provides hosted Postgres, authentication, storage, real-time channels, and serverless functions. This removes the need to manage servers directly and lets us focus on features.

**Key design patterns and frameworks**  
- Serverless model via Supabase Edge Functions for custom logic (e.g., PDF generation).  
- Auto-generated RESTful API (PostgREST) on top of our Postgres schema.  
- Real-time subscriptions via Supabase Realtime (based on PostgreSQL replication).  
- Row-Level Security (RLS) policies enforce data access rules at the database level.

**Scalability, maintainability, performance**  
- Supabase scales the database vertically and horizontally under the hood.  
- Serverless functions scale automatically per request.  
- Database schema-driven APIs reduce boilerplate and keep client/server contract consistent.  
- RLS centralizes permission logic, reducing repeated checks in application code.  

## 2. Database Management

**Technologies used**  
- Database type: Relational (SQL)  
- System: PostgreSQL (hosted by Supabase)

**Data handling**  
- Structured in tables with clear relationships (one-to-many between users and documents, documents and signatures, documents and chat messages).  
- Supabase Storage for binary assets (signature images, final PDF files).  
- Access via Supabase JS client or Edge Function, with TanStack Query on the frontend for caching and synchronization.

**Data management practices**  
- Use of Row-Level Security (RLS) policies on all tables.  
- Environment-specific SQL migration files to manage schema changes.  
- Backups and point-in-time recovery configured via Supabase dashboard.

## 3. Database Schema

**Human-readable description**  
1. **users**: Stores each user’s ID, email, role (admin or user), and metadata like creation date.  
2. **document_templates**: Admin-managed templates with fields for name, content (with merge tags), and owner (admin reference).  
3. **documents**: Generated agreements based on a template, linked to a user and template, with status (pending, signed, canceled).  
4. **signatures**: Each user signature record linked to a document, containing a URL to the stored image, timestamp, and signer ID.  
5. **chat_messages**: Real-time conversation entries linked to a document, with sender ID, message text, and timestamp.

**PostgreSQL schema (SQL)**
```sql
-- users table
drop table if exists users cascade;
create table users (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  role text not null check (role in ('admin','user')),
  created_at timestamptz not null default now()
);

-- document_templates table
drop table if exists document_templates cascade;
create table document_templates (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  content text not null,
  owner_id uuid references users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- documents table
drop table if exists documents cascade;
create table documents (
  id uuid primary key default uuid_generate_v4(),
  template_id uuid references document_templates(id) on delete restrict,
  user_id uuid references users(id) on delete cascade,
  status text not null check (status in ('pending', 'signed', 'canceled')) default 'pending',
  created_at timestamptz not null default now()
);

-- signatures table
drop table if exists signatures cascade;
create table signatures (
  id uuid primary key default uuid_generate_v4(),
  document_id uuid references documents(id) on delete cascade,
  signer_id uuid references users(id) on delete cascade,
  image_url text not null,
  signed_at timestamptz not null default now()
);

-- chat_messages table
drop table if exists chat_messages cascade;
create table chat_messages (
  id uuid primary key default uuid_generate_v4(),
  document_id uuid references documents(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  message text not null,
  sent_at timestamptz not null default now()
);
```

## 4. API Design and Endpoints

**Approach**  
We leverage Supabase’s auto-generated RESTful API (PostgREST) with JWT authentication. Custom logic (e.g., PDF creation) is handled in Edge Functions.

**Key endpoints**  
- `POST /auth/v1/signup` and `POST /auth/v1/token`: User registration and login.  
- `GET /rest/v1/users`: Fetch user profile (RLS ensures users see only their own).  
- `GET /rest/v1/document_templates`: Admins list or search templates.  
- `POST /rest/v1/documents`: Create a new document for a user from a selected template.  
- `PATCH /rest/v1/documents?id=eq.{id}`: Update document status (e.g., set to “signed”).  
- `GET /rest/v1/chat_messages?document_id=eq.{docId}`: List chat messages for a document.  
- `POST /rest/v1/chat_messages`: Send a new chat message.  
- `GET /rest/v1/signatures?document_id=eq.{docId}`: Retrieve signature records.  
- **Edge Function**: `/functions/v1/generate_pdf`: Custom endpoint to assemble and return the signed PDF.

## 5. Hosting Solutions

**Cloud provider**  
- Supabase Cloud (hosted on AWS/GCP under the hood).  
- Edge Functions run globally on Supabase’s Deno runtime.

**Benefits**  
- **Reliability**: Supabase SLA and managed backups.  
- **Scalability**: Automatic scaling of database and functions.  
- **Cost-effectiveness**: Pay-as-you-go model with generous free tier for early stages.

## 6. Infrastructure Components

- **Load Balancer**: Managed by Supabase for HTTP, database connections, and Edge Functions.  
- **Caching**:  
  - Client-side caching with TanStack Query.  
  - CDN caching for Storage assets (signature images, PDFs) via Supabase’s built-in CDN.  
- **Content Delivery Network (CDN)**: Global edge network serves files stored in Supabase Storage.  
- **Serverless Functions**: Supabase Edge Functions for tasks like PDF assembly or webhooks.  
- **Monitoring & Logging**: Supabase dashboard for real-time metrics, logs, and query performance insights.

## 7. Security Measures

- **Authentication**: Supabase Auth with email/password. JWT tokens for API calls.  
- **Authorization**:  
  - Role-based access control (roles: `admin`, `user`) embedded in JWT.  
  - Row-Level Security (RLS) policies on every table to restrict read/write based on user ID and role.  
- **Data Encryption**:  
  - SSL/TLS in transit.  
  - AES-256 at rest for database and storage.  
- **Input Validation**: Zod schemas in forms and Edge Functions to validate user data.  
- **Audit Logging**: Supabase audit logs capture schema changes and function deployments.

## 8. Monitoring and Maintenance

- **Performance Monitoring**:  
  - Supabase Query Performance Insights for slow queries.  
  - Uptime and latency alerts via integrated monitoring.  
- **Error Tracking**:  
  - Edge Functions report errors to Sentry (or similar) for stack traces.  
- **Backup & Recovery**:  
  - Automated daily backups with point-in-time recovery in Supabase.  
- **Maintenance Strategy**:  
  - Schema migrations tracked via SQL migration files.  
  - Regular RLS policy reviews whenever new features are added.  

## 9. Conclusion and Overall Backend Summary

This backend leans on Supabase’s managed services to deliver a scalable, secure, and low-maintenance foundation.  
- **Architecture**: Serverless, RLS-driven, and real-time ready.  
- **Data Layer**: Structured Postgres schema with clear relations and policies.  
- **APIs**: Auto-generated REST endpoints supplemented by Edge Functions.  
- **Infrastructure**: Fully managed, auto-scaling, with global CDN and built-in monitoring.  
- **Security**: JWT, RLS, encryption, and best-practice auditing.  

This setup meets the project’s goal of a robust digital agreement platform with real-time chat, secure signature capture, and PDF generation—while keeping operations simple and cost-efficient.