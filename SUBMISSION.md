# Submission

This submission includes the following:

## 1. Application Source Code
- React + Vite frontend.
- Node.js + Fastify backend.
- MongoDB integration using Mongoose.
- REST API implementation.

## 2. Document Management
- Create new documents.
- Rename existing documents.
- Edit and save document content.
- Reopen previously saved documents.
- Persistent document storage.

## 3. Rich Text Editing
- Bold, italic, and underline formatting.
- Headings.
- Bulleted and numbered lists.
- Document content stored in Tiptap JSON format.

## 4. File Import
Supported file formats:
- `.txt`
- `.md`
- `.docx`

Imported files are converted into editable documents.

## 5. Document Sharing
- Share documents with other registered users.
- Viewer and Editor permissions.
- Update or revoke sharing permissions.
- Separate views for owned and shared documents.
- Backend-enforced access control.

## 6. Authentication
- Demo user authentication.
- Owner and collaborator demo accounts.
- HTTP-only authentication cookies.

## 7. Documentation
- `README.md` – Setup, installation, and run instructions.
- `SUBMISSION.md` – Submission contents.
- `ARCHITECTURE.md` – Application architecture and implementation decisions, if included.

## 8. Deployment
- Frontend: https://document-editor-nu-virid.vercel.app
- Backend: [Insert deployed backend URL]

## 9. Testing
- [List automated tests included.]
- [List manually verified application workflows.]

## 10. AI-Native Workflow

I used **ChatGPT** as an AI development assistant throughout the project.

AI helped accelerate development by:
- Planning the application architecture and breaking down requirements into manageable tasks.
- Generating initial implementations for API endpoints, React components, and document import functionality.
- Troubleshooting integration issues involving MongoDB, Fastify, CORS, authentication, and file uploads.
- Reviewing implementation approaches and suggesting improvements to validation, error handling, and access control.

I treated AI-generated code as a starting point rather than accepting it without review. I reviewed and adjusted generated implementations to fit the application's architecture, dependencies, and requirements. I also made implementation decisions myself, particularly around document permissions, persistence, and optimistic concurrency handling.

To verify the results, I tested the application through its actual user interface, checking document creation, editing, saving, reopening, file importing, and sharing permissions. I also reviewed API behavior and error handling to ensure that permissions were enforced on the backend rather than relying only on frontend restrictions.

Overall, AI helped me move faster through implementation and troubleshooting, while I remained responsible for technical decisions, code quality, and validating the final behavior.