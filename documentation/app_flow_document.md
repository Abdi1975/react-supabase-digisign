# Application Flow Document for react-supabase-digisign

## Onboarding and Sign-In/Sign-Up

When a new visitor arrives, they first see a simple landing page that explains the digital agreement platform and invites them to sign up or log in. The landing page features a clear call to action for both creating an account and signing in. To register, users click the Sign Up button and are taken to a form where they enter their email address, choose a password, and confirm their password. After submitting, they receive an email verification link. Once they verify their email, they are automatically redirected to the sign-in page. In addition to the email/password method, social login options are available if the Supabase Auth configuration includes providers such as Google or GitHub. Users can click the respective social login button, grant permissions, and be redirected back to the application as authenticated users.

If a returning user needs to sign in, they click the Sign In button on the landing page, enter their email and password, and submit. Upon successful authentication, the application reads their role from the JWT token and redirects them to either the Admin Dashboard or User Dashboard. Should the user forget their password, they click the Forgot Password link on the sign-in form, enter their registered email, and submit. Supabase sends a reset link to their email. When the user follows the link, they land on a Reset Password page where they enter and confirm a new password. After successfully resetting, they are returned to the sign-in page to log in with their updated credentials. At any time, users can sign out by clicking their avatar or profile icon in the header and selecting Sign Out, which clears their session and returns them to the landing page.

## Main Dashboard or Home Page

Once authenticated, each user lands on a customized dashboard. The Admin Dashboard features a top navigation bar with the application logo on the left and a user profile menu on the right. Below the logo, a sidebar lists main sections: Templates, Documents, Users, and Settings. The central panel displays a summary view of recent activity, including counts of pending documents, recent signature events, and active chat sessions. At the bottom of the sidebar, Admins can access an Invite User feature to add new team members.

The User Dashboard has a similar structure but exposes only Documents, Chat, and Profile sections in the sidebar. The central panel shows a list of their current agreements sorted by status (Pending Signature, Signed, Rejected). A filter bar above the list lets them quickly find documents by name or date. The top navigation remains consistent, allowing users to open their settings page or sign out from any screen.

From either dashboard, clicking on a sidebar item transitions the main content area to the corresponding feature page. The header remains fixed, ensuring that navigation and account actions are always accessible.

## Detailed Feature Flows and Page Transitions

### Template Management Flow

Admins navigate to the Templates page by clicking Templates in the sidebar. On this page, they see a table listing existing templates. To create a new template, they click the Create Template button, opening a full-page form powered by React Hook Form and Zod. They enter a template name, description, and compose the document body with merge field placeholders. They may add, reorder, or remove merge fields via inline controls. Once the form is valid, they click Save, triggering a Supabase insert call. Upon success, the table updates automatically, and a toast notification confirms creation. To edit or delete an existing template, Admins click the corresponding icon in the table row, which opens the same form pre-populated or a confirmation dialog, respectively. All state updates reflect instantly thanks to TanStack Query invalidations.

### Document Creation and Viewing Flow

Admins start a new document by clicking Documents in the sidebar, then selecting Create Document. They choose a template from a dropdown list, fill in the merge field values in a dynamic form, and assign one or more users to sign. When they submit, the application calls Supabase to insert the document record and create associated signature placeholders. The newly created document appears in the Documents list, showing its status as Pending Signature.

Users see incoming documents in their Dashboard list. To view a document, they click its row, which transitions the main panel to a Document Detail page. The detail view displays the generated document preview, the merge field data, and a sidebar that shows the signature canvas or chat panel based on status.

### Real-Time Chat Flow

On the Document Detail page, clicking the Chat tab opens the ChatPanel on the right side in a sliding sheet. The panel displays the conversation history fetched via Supabase initial query and subscribes to real-time updates on the document’s chat channel. Users type messages into an input field, and pressing Enter or clicking Send writes the message to the database. The chat view scrolls automatically and updates instantly for all participants without page reload. When users are done chatting, they can close the sheet by clicking the X icon, returning to the document preview.

### Signature Capture Flow

If the document is pending signature, the Document Detail page shows a Sign button. Clicking it opens a modal containing the SignatureCanvas component. The user draws their signature on the canvas using mouse or touch. Clear and Undo buttons let them refine their strokes. When ready, they click Confirm. The component exports the canvas image as a PNG, and the application uploads it to Supabase Storage. After successful upload, a record is inserted into the signatures table linking the image URL to the document and user. The modal closes, the document status updates to Signed for that user, and a toast confirms the signature. If all required parties have signed, the document status changes to Completed.

### PDF Generation and Download Flow

Once all signatures are collected, a Download PDF button appears in the Document Detail header. Clicking it triggers a client-side utility that fetches the document data and signed image URLs from Supabase. Using the pdf-lib library, the utility merges the base document content with each signature at the designated merge field positions. When the PDF is assembled, the browser prompts the user to save the file locally. This PDF retains the layout and captured signatures exactly as seen in the preview.

## Settings and Account Management

Users access their individual settings by clicking the profile icon in the top navigation and selecting Profile. The Profile page displays their email, role, and basic preferences. They can update their display name, change their password via a secure form, or configure notification preferences for chat messages and document status changes. After submitting changes, the page calls Supabase to update the user metadata and shows a confirmation toast. Admins who navigate to the Settings section from the sidebar can manage application-wide configurations such as email templates for password resets or user invitation emails. Both users and admins can always return to their respective Dashboards by clicking Dashboard in the header.

## Error States and Alternate Paths

If users enter invalid credentials during sign in, the sign-in form displays an inline error message explaining whether the email is unregistered or the password is incorrect. Network connectivity issues show a full-screen message with a Retry button that re-attempts the last action. When form validation fails in template or document creation, fields are highlighted, and error text appears below each offending input. Attempts to access restricted pages, such as a user opening the Templates page, result in a redirect to a Forbidden page with guidance to contact an administrator. If a Supabase RLS policy blocks an operation, a toast notification explains that the user lacks permission for that action. In all error scenarios, clear messaging guides the user to either correct their input, retry the request, or contact support.

## Conclusion and Overall App Journey

In summary, a new user discovers the application via the landing page, registers with email or social login, verifies their account, and logs in. Based on their role, they land on a tailored dashboard with access to templates, documents, or user management. Administrators create and manage templates, generate documents, and oversee all signatures. Users receive documents, chat in real time with collaborators, and capture their signatures via an intuitive canvas. Upon completion, participants download a final PDF. Throughout everyday use, users manage their profile settings, handle errors with clear guidance, and navigate seamlessly between features using a consistent header and sidebar structure. This complete flow ensures that each digital agreement moves from creation to signature and archiving in a smooth, user-friendly journey.