# ChatSphere

ChatSphere is a real-time chat application split into a `backend` API/server and a `frontend` React app.

## Repository structure

- `backend/` - Node.js server and API logic
- `frontend/` - React / Vite client application

## Backend

The backend is a Node.js/Express service with realtime messaging support.

Key backend details:
- Uses `express` for HTTP routes
- Uses `socket.io` for realtime chat/socket communication
- Uses `sqlite3` for local database storage
- Uses `bcryptjs` for password hashing and `jsonwebtoken` for auth tokens
- Uses `cors` and `dotenv` for configuration and cross-origin support

### Setup

```bash
cd backend
npm install
```

### Run

Start the backend service from the backend folder using the available Node command or script in `package.json`.

For example:

```bash
cd backend
node server.js
```

If a custom start script is configured, use that instead.

### Environment

The backend expects environment variables to be defined in `backend/.env`.

## Frontend

The frontend is a React application built with Vite.

### Setup

```bash
cd frontend
npm install
```

### Run

```bash
cd frontend
npm run dev
```

## Notes

- Ensure the backend and frontend are started separately.
- Configure backend environment variables before running the server.
- The backend uses SQLite for local persistence.
