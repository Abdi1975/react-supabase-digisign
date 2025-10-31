# Technology Stack Document

This document outlines the key technologies chosen for the **Website Surat Perjanjian dengan Tanda Tangan Digital**, explaining each component in clear, everyday language. You don’t need a technical background to understand how these pieces fit together and why they were selected.

## 1. Frontend Technologies

These are the tools and libraries that power everything you see and interact with in your browser:

- **React 18**  
  A popular JavaScript library for building user interfaces. React lets us create reusable pieces (components) that make the interface easier to develop and maintain.

- **Vite**  
  A modern build tool that starts up extremely fast and bundles our code for production quickly. It makes our development experience snappy and reduces waiting time when adding or editing features.

- **Tailwind CSS**  
  A utility-first styling framework. Instead of writing custom CSS rules from scratch, we apply small, descriptive classes directly in our markup. This speeds up styling and ensures the app looks great on desktop and mobile.

- **shadcn/ui**  
  A set of ready-made, accessible UI components (buttons, dialogs, tables, etc.). It helps us maintain a consistent look and feel while keeping the code clean and standardized.

- **React Hook Form + Zod**  
  Together, these handle form creation and validation. React Hook Form captures user input efficiently, and Zod verifies the data matches the rules we define (for example, ensuring an email field really looks like an email).

- **TanStack Query**  
  Manages server data in the app—fetching lists of documents, retrieving chat messages, and keeping everything in sync across multiple screens. It also handles loading indicators and error states automatically.

- **Framer Motion**  
  A simple library for adding smooth animations (for example, when modals appear or list items update). It enhances user experience by making transitions feel more natural.

- **Lucide React**  
  An icon set that provides crisp, scalable vector icons we can drop into buttons, menus, or status indicators.

- **next-themes**  
  Manages light and dark mode in the browser. Users can switch themes, and the app remembers their preference.

- **Zustand** (optional)  
  A minimal state-management library for sharing small bits of data (like chat notification counts or UI toggles) across different parts of the app.

- **React Router**  
  Handles navigation within our single-page app. It directs users to Admin or User dashboards based on their login status and role.

## 2. Backend Technologies

These services run “in the cloud” and store or process data for our application:

- **Supabase**  
  A complete Backend-as-a-Service built on PostgreSQL. It provides:
  - **Authentication**: secure email-based login and role assignments (`admin` or `user`).
  - **Database (Postgres)**: stores users, document templates, documents, signatures, chat messages, and metadata.
  - **Storage**: holds uploaded signature images and final PDF files.
  - **Realtime**: powers the live chat feature so messages and document status updates appear instantly for all participants.

- **Signature Capture Library**  
  A small JavaScript library (such as `signature_pad`) embedded in a custom component that lets users draw their signature on a canvas.

- **pdf-lib**  
  A JavaScript library that merges document templates and signature images into a finished PDF file on the client side, ready for download.

## 3. Infrastructure and Deployment

How we store our code, test changes, and deliver updates to users:

- **Version Control: Git & GitHub**  
  All code is stored in a GitHub repository. Changes are tracked, reviewed, and merged through pull requests to ensure quality.

- **Continuous Integration / Continuous Deployment (CI/CD)**  
  Automated pipelines (e.g., GitHub Actions) run tests, build the app, and deploy successful updates to our hosting platform.

- **Hosting: Vercel (or Netlify)**  
  A serverless hosting service optimized for modern frontends. When code is merged, the latest version is built and published automatically, ensuring minimal downtime.

- **Environment Variables**  
  Securely store keys and URLs (like Supabase credentials) so sensitive data isn’t exposed in the codebase.

## 4. Third-Party Integrations

External tools that extend our app’s capabilities without reinventing the wheel:

- **Supabase** (Auth, Database, Storage, Realtime)  
  All of our core backend needs are covered by one service.

- **signature_pad**  
  Provides a reliable signature-capture canvas component.

- **pdf-lib**  
  Handles on-the-fly PDF creation without needing a separate server.

- **shadcn/ui**  
  Pre-built UI components accelerate design and maintain accessibility standards.

- **Framer Motion**  
  Eases the addition of polished animations.

## 5. Security and Performance Considerations

Ensuring data stays safe and the app runs smoothly:

Security Measures:
- **Supabase Row Level Security (RLS)**  
  Database rules that ensure users only see and modify their own documents and chat messages. Admins have broader access but cannot bypass security policies.
- **JWT Tokens & Role Claims**  
  Every logged-in user’s role is embedded in a secure token, which the frontend and Supabase use to enforce access rules.
- **Encrypted Storage**  
  Signature images and PDFs are stored securely and only accessible to authorized users.

Performance Optimizations:
- **Caching with TanStack Query**  
  Frequently accessed data (document lists, chat history) is cached in the browser to reduce repeated network requests.
- **Lazy Loading & Code Splitting**  
  Non-critical parts of the app (for example, the signature component or PDF generator) load only when needed, speeding up initial page loads.
- **Responsive Design**  
  Tailwind CSS ensures layouts adapt fluidly to different screen sizes, providing a fast and consistent experience on mobile and desktop.

## 6. Conclusion and Overall Tech Stack Summary

By combining a modern React frontend (Vite, Tailwind CSS, shadcn/ui) with a serverless Supabase backend, we achieve a robust, scalable, and secure platform for managing digital agreements. Third-party libraries like `signature_pad` and `pdf-lib` let us capture signatures and generate PDFs without extra servers. Automatic deployments, CI/CD pipelines, and strong security policies (RLS, JWT) ensure continuous reliability and data protection.

This stack aligns with our project goals by:
- Delivering real-time collaboration through Supabase Realtime chat
- Ensuring secure, role-based access and data storage
- Providing a responsive, accessible interface with consistent design patterns
- Minimizing infrastructure overhead with a serverless approach

In short, our technology choices work together to give users a smooth, secure, and feature-rich experience for creating, signing, and managing agreement documents online.