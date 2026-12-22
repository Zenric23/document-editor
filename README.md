# Document Editor

A web-based document editor that allows users to create, edit, import, and share documents with rich-text formatting.

## Features

- Create, rename, edit, save, and reopen documents.
- Rich-text editing (bold, italic, underline, headings, and lists).
- Import `.txt`, `.md`, and `.docx` files.
- Share documents with other users.
- Role-based permissions (Owner, Editor, Viewer).
- Persistent document storage.
- Optimistic concurrency control to prevent stale updates.

## Tech Stack

**Frontend**

- React + Vite
- Mantine UI
- Tiptap
- TanStack Query
- Axios

**Backend**

- Node.js
- Fastify
- MongoDB + Mongoose
- JWT Authentication
- Zod
- Vitest

## Prerequisites

- Node.js 22+
- npm
- MongoDB Atlas or local MongoDB

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd document-editor
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file:

```env
NODE_ENV=development
PORT=8080
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
CLIENT_ORIGIN=http://localhost:5173
UPLOAD_DIR=uploads
MAX_UPLOAD_SIZE=5242880
DEMO_OWNER_PASSWORD=your_password
DEMO_COLLABORATOR_PASSWORD=your_password
```

Seed demo accounts:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173.

## Demo Accounts

| Role         | Email                    | Password
| ------------ | ------------------------ | ------------------------
| Owner        | owner@example.com        | password123
| Collaborator | collaborator@example.com | password321

Passwords are configured through the backend environment variables.

## File Import

Supported formats:

| Format  | Description                                              |
| ------- | -------------------------------------------------------- |
| `.txt`  | Plain text                                               |
| `.md`   | Markdown with basic formatting                           |
| `.docx` | Microsoft Word documents with supported basic formatting |

Maximum upload size: 5 MB.

Imported content is converted into Tiptap JSON and saved as a new document. Original uploaded files are not retained.

## Running Tests

Run backend automated tests:

```bash
cd server
npm test
```

## Deployment

- Frontend: YOUR_FRONTEND_URL
- Backend: YOUR_BACKEND_URL
