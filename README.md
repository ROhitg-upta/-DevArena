# DevArena

Production-grade MERN hackathon management platform built with clean layered architecture.

## Stack

- **Frontend:** React, Vite, Tailwind CSS v4, shadcn/ui, React Router, Axios, Socket.io client
- **Backend:** Node.js, Express 5, MongoDB + Mongoose, Zod, JWT, Cloudinary, Socket.io

## Structure

```text
DevArena/
├── client/   # React + Vite + Tailwind + shadcn/ui
└── server/   # Express API (routes -> controllers -> services -> models)
```

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Copy environment templates and fill in your values:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
3. Run development servers:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
4. Verify build:
   ```bash
   npm run build
   ```

## API Response Format

All API responses strictly return:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```
