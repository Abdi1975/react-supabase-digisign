# Frontend Guideline Document

This document outlines the structure, design principles, and technologies used in the `react-supabase-digisign` frontend. It’s written in simple language so anyone can understand how the frontend is set up, maintained, and extended.

## 1. Frontend Architecture

### 1.1 Overall Structure
- We use **React 18** to build a Single-Page Application (SPA). The app is bundled and served by **Vite**, which gives fast startup and lightning-fast hot module replacement.
- All data comes from a **Supabase** backend (Postgres database, Auth, Storage, and Realtime). We talk to Supabase via its JavaScript SDK.
- The code lives under `src/`, divided into:
  - **`components/ui/`**: Reusable UI pieces (buttons, dialogs, tables).
  - **`features/`**: Feature folders (documents, chat, signature, auth).
  - **`hooks/`**: Custom React hooks for data and logic.
  - **`lib/`**: The single Supabase client and API helpers.

### 1.2 Scalability, Maintainability & Performance
- **Component-Based**: Each UI and feature lives in its own folder, so teams can work in parallel without conflicts.
- **Lazy Loading & Code Splitting**: We load heavy parts (like the PDF generator or chat panel) only when needed, improving initial load time.
- **Server-State Management**: By using **TanStack Query**, API calls are cached, de-duplicated, and automatically updated across components.
- **Utility-First Styling**: Tailwind CSS keeps our CSS footprint small and efficient, and Vite tree-shakes unused styles.

## 2. Design Principles

We follow three main principles:

1. **Usability**: The interface is intuitive. Key actions (like "Sign Document" or "Start Chat") are always visible and clearly labeled.
2. **Accessibility**: All components meet WCAG guidelines. We use semantic HTML, ARIA labels, and test with tools like Axe DevTools.
3. **Responsiveness**: Mobile-first design with Tailwind. Breakpoints adapt layouts for phones, tablets, and desktops.

These get applied by:
- Choosing accessible, keyboard-friendly components from **shadcn/ui**.
- Ensuring color contrast (see Color Palette below).
- Adding focus styles and skip-links for keyboard navigation.

## 3. Styling and Theming

### 3.1 Styling Approach
- **Tailwind CSS** (utility-first) for rapid, consistent styling.
- No separate SASS or CSS modules; Tailwind handles everything.

### 3.2 Theming
- **next-themes** manages light and dark modes automatically.
- Users can toggle themes, and the choice persists across sessions.

### 3.3 Visual Style
- **Modern Flat Design**: Clean surfaces, minimal shadows, and crisp edges.

### 3.4 Color Palette
| Role       | Light Mode    | Dark Mode     |
|------------|---------------|---------------|
| Background | #FFFFFF       | #1F2937       |
| Text       | #111827       | #F9FAFB       |
| Primary    | #3B82F6       | #60A5FA       |
| Secondary  | #6366F1       | #818CF8       |
| Success    | #10B981       | #34D399       |
| Warning    | #F59E0B       | #FBBF24       |
| Error      | #EF4444       | #F87171       |
| Neutral    | #6B7280       | #9CA3AF       |

### 3.5 Typography
- **Font Family**: `Inter`, falling back to `system-ui`.
- **Headings**: Bold, using larger sizes for hierarchy.
- **Body Text**: Regular, comfortable reading size (16px base).

## 4. Component Structure

- **UI Primitives (`components/ui/`)**: Basic building blocks—`Button`, `Input`, `Dialog`, `Table`, etc.
- **Feature Components (`features/{domain}/`)**: Compose UI primitives into pages and widgets:
  - `features/documents/DocumentList.tsx`
  - `features/chat/ChatPanel.tsx`
  - `features/signature/SignatureCanvas.tsx`
  - `features/auth/Login.tsx`
- **Why Component-Based?**
  - Encourages **reusability** (no repeated code).
  - **Easier testing** on small, focused pieces.
  - **Parallel development**: Teams can own different components or features.

## 5. State Management

### 5.1 Server State
- **TanStack Query** handles fetching, caching, and updating data from Supabase. Queries auto-refresh on mutations and handle loading/error states out of the box.

### 5.2 Client State
- **Zustand** (optional) can manage global UI state (e.g., chat notifications, theme toggles).
- **Context API** is used sparingly—only for cross-cutting concerns like the current user.

### 5.3 How It Works Together
1. A component calls a custom hook (e.g., `useDocuments`) that uses TanStack Query to fetch data.
2. If the user signs out or toggles a theme, Zustand or Context updates interested components.
3. The UI updates automatically, with minimal rerenders.

## 6. Routing and Navigation

- **React Router v6** powers client-side routing.
- **`BrowserRouter`** wraps the app, with a `<Routes>` setup like:
  - `/login` and `/register` (public)
  - `/admin/*` (protected Admin dashboard)
  - `/user/*` (protected User dashboard)
  - Redirects based on role stored in the JWT.
- **Protected Routes** ensure unauthenticated users see the login page, and `role` claims direct users to the right area.

## 7. Performance Optimization

- **Code Splitting**: Each route and heavy component (like the PDF tool) uses `React.lazy` and `Suspense`.
- **Lazy Loading Assets**: Images and third-party libraries load on demand.
- **Vite Optimizations**: Fast builds, ES modules, and tree shaking remove unused code.
- **Tailwind Purge**: Unused CSS classes are stripped in production.

## 8. Testing and Quality Assurance

### 8.1 Unit Testing
- **Vitest** for utility and hook tests (e.g., PDF generator logic, hook behavior).

### 8.2 Component Testing
- **React Testing Library** to render components and assert on UI and interactions. Important for: `SignatureCanvas`, `ChatPanel`, `DocumentList`.

### 8.3 End-to-End Testing
- **Playwright** or **Cypress** simulates user flows:
  1. Admin logs in, creates a document.
  2. User logs in on another browser, sees the doc, chats, signs.
  3. Both see real-time updates.

### 8.4 Accessibility Audits
- Use **Axe DevTools** regularly to catch contrast or focus issues.

## 9. Error Handling and User Feedback

- Wrap all Supabase calls with try/catch.
- Show clear messages using **shadcn/ui**’s `Toast` component:
  - Network errors: “Check your connection and try again.”
  - RLS/Permission errors: “You don’t have access to this document.”
  - Validation errors: Inline form messages powered by Zod.

## 10. Conclusion and Overall Summary

This frontend setup balances speed, scalability, and developer happiness. By leveraging:
- **React + Vite** for a modern, snappy dev experience.
- **Tailwind + shadcn/ui** for consistent, accessible design.
- **TanStack Query + Zustand** for clear state management.
- **Supabase** for a full-featured, serverless backend.

You get a ready-to-go foundation for a digital agreement platform with real-time chat, secure signature capture, and PDF generation. All pieces fit together to deliver a fast, reliable, and user-friendly application that can grow with your needs.
