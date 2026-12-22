# Document Editor

A collaborative document editor with rich-text formatting,
document management, and role-based sharing.

## Tech Stack

- React + Vite
- Mantine UI
- Tiptap Rich Text Editor
- Fastify
- MongoDB + Mongoose
- TanStack Query
- JWT Authentication

## Prerequisites

- Node.js 22+
- npm
- MongoDB Atlas account or local MongoDB

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd document-editor
```

### Backend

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
DEMO_OWNER_PASSWORD=your_demo_password
DEMO_COLLABORATOR_PASSWORD=your_demo_password
```

Seed demo accounts:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

### Frontend

Open another terminal:

```bash
cd client
npm install
```

Create `.env`:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173

## Demo Accounts

| Role         | Email                    |
| ------------ | ------------------------ |
| Owner        | owner@example.com        |
| Collaborator | collaborator@example.com |

Use the demo passwords configured for the environment.

## Features

- Create and manage documents
- Rich text editing
- Save and reopen documents
- Import supported files
- Share documents with other users
- Viewer and editor permissions
- Persistent document storage
