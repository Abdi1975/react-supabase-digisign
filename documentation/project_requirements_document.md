# Project Requirements Document (PRD)

## 1. Project Overview
This project is a web-based platform called **Website Surat Perjanjian dengan Tanda Tangan Digital** (Digital Agreement Website). It lets administrators create and manage agreement templates, generate custom documents, and collect legally binding digital signatures from users. The system also includes a real-time chat per document, so both parties can discuss terms in context.

The core problem it solves is the manual, paper-based agreement process: printing, mailing, scanning, and storing signed documents. Key objectives are fast template creation, seamless document generation, secure signature capture, instant in-app collaboration, and on-the-fly PDF download. Success means a user can log in, receive an agreement link, sign it digitally, chat with the issuer if needed, and get a final PDF—all without leaving the browser.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (MVP):**
- Email-based authentication with two roles: **Admin** and **User**
- Admin dashboard to create, edit, delete **agreement templates** (merge fields supported)
- Document generation using chosen template and user data
- Canvas-based digital signature capture and storage in Supabase
- Real-time chat linked to each document via Supabase Realtime channels
- PDF assembly on the client side combining document text and signature
- Responsive UI for desktop and mobile (light/dark mode)
- Basic error handling and user feedback via toast notifications
- Supabase Row-Level Security (RLS) policies to restrict data access

**Out-of-Scope (Phase 2+):**
- Integration with external e-signature providers (e.g., DocuSign)
- Multi-language/localization support
- Audit logs and version history
- Role hierarchy beyond Admin/User (e.g., Supervisor)
- Bulk document mailing or scheduling
- Offline or native mobile applications
- Advanced analytics or reporting dashboards

## 3. User Flow
A new user visits the site and signs up with their email. After verification, they are routed to the **User Dashboard**, which lists any pending or signed agreements. If the Admin creates a new document for them, they see it appear in real time. They click to view the document, read the terms, and sign in the embedded canvas. If questions arise, they can open the chat panel on the right to message the Admin directly.

An Admin logs in and lands on the **Admin Dashboard**. They navigate to the **Templates** section to build or update an agreement template using merge-field placeholders. Then they go to **Documents**, select a template, fill in recipient data, and send it. The system creates a document record and notifies the User. On the same screen they can view chat messages, track signature status (pending/signed), and download the final PDF once the user signs.

## 4. Core Features
- **Authentication & Role Management**: Email signup/login, JWT with `admin` or `user` role.
- **Template CRUD**: Admin can create, modify, delete templates with form validation (React Hook Form + Zod).
- **Document Generation**: Instantiate a template with user data, store record in Supabase.
- **Signature Capture**: Canvas component (signature_pad) to draw, upload to Supabase Storage, save URL in `signatures` table.
- **Real-Time Chat**: Per-document chat using Supabase Realtime channels, automatic UI updates.
- **PDF Generation**: Client-side merging of template text and signature image using `pdf-lib`, downloadable file.
- **Responsive UI & Theming**: Tailwind CSS, `shadcn/ui` components, `next-themes` for dark/light mode.
- **Server State Management**: TanStack Query for fetching and caching documents, templates, chats.
- **Global State (optional)**: Zustand for UI states like active document or notification counts.
- **Security Rules**: Supabase RLS to enforce user-level data access.
- **Error Handling & Feedback**: Toast notifications for failures (network, permission, validation).

## 5. Tech Stack & Tools
**Frontend**
- React 18 (SPA) with Vite
- Tailwind CSS & `shadcn/ui` component library
- React Hook Form + Zod for form/schema validation
- TanStack Query for server state management
- Framer Motion for UI animations
- Lucide React for icons
- next-themes for light/dark mode
- signature_pad (or Fabric.js) for signature canvas
- pdf-lib for PDF assembly
- Zustand for optional global UI state

**Backend**
- Supabase (Postgres database, Auth, Storage, Realtime)
- Supabase Edge Functions (optional for chat write operations)
- Supabase Row-Level Security policies

**Testing & IDE**
- Vitest for unit tests
- React Testing Library for component tests
- Playwright or Cypress for end-to-end flows
- Recommended IDE: VS Code with Cursor or Windsurf plugin for AI-assisted coding

## 6. Non-Functional Requirements
- **Performance:** Document list renders under 200ms; chat message propagation under 100ms; PDF generation under 2s.
- **Security:** HTTPS only, secure JWT storage, RLS policies on all tables, input sanitization.
- **Scalability:** Support up to 5,000 concurrent users; Supabase connection pooling.
- **Usability:** WCAG 2.1 AA accessibility compliance; mobile-first responsive design.
- **Reliability:** 99.9% uptime for critical flows; retry logic on transient network failures.
- **Compliance:** Data stored in GDPR-compliant regions; clear privacy policy and TOS.

## 7. Constraints & Assumptions
- Supabase project and keys available at launch.
- Modern evergreen browsers (Chrome, Edge, Safari, Firefox).
- Users have an active internet connection.
- All PDF generation occurs client-side; no server CPU used for PDFs.
- Supabase Realtime channel limits and rate limits are sufficient for MVP user volumes.
- RLS policies will be authored based on user ID and role claims in JWT.

## 8. Known Issues & Potential Pitfalls
- **Realtime Rate Limits:** Supabase imposes limits on channel messages. Mitigation: debounce chat sends, batch UI updates.
- **Canvas Draw Differences:** Signature rendering may vary slightly across browsers. Mitigation: normalize canvas size and pen width.
- **Large PDFs or Images:** Very long documents or high-res signatures may bloat PDF size. Mitigation: compress images before upload, set reasonable page limits.
- **Offline Use:** No offline fallback—users need connectivity. Future phases can add local caching.
- **RLS Misconfiguration:** If RLS is overly restrictive or permissive, data leaks or blocks. Mitigation: thorough policy testing with unit and E2E tests.
- **Error Edge Cases:** Network interruptions during signature upload may leave partial data. Mitigation: implement atomic upload + table update in a single transaction or retry logic.

---
This PRD provides a clear, complete blueprint for building the digital agreement web application. It contains all requirements and avoids ambiguity, ensuring an AI model or engineering team can generate subsequent technical documents without gaps.