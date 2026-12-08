# Connect Chat — Backend (MySQL)

## Requirements
- Node.js 20+
- MySQL 8+

## Create database
Run this in MySQL:
```sql
CREATE DATABASE connect_chat
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

## Setup
```bash
npm install
cp .env.example .env
# Set DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD and a long JWT_SECRET
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

## API
- `POST /api/auth/register` — `{ username, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — Bearer token
- `GET /api/users?search=name` — Bearer token
- `GET /api/chats` — Bearer token
- `POST /api/chats` — `{ userId }`, Bearer token
- `GET /api/messages/:chatId` — Bearer token
- `POST /api/messages` — `{ chatId, content }`, Bearer token

## Socket.IO
Connect with `auth: { token }`. Events: `join_chat`, `leave_chat`, `send_message`, `new_message`, `typing`, `stop_typing`, `user_online`, `user_offline`.

## Database tables
Sequelize creates `users`, `chats`, `chat_members`, and `messages` tables on startup. `sequelize.sync()` is suitable for local development; use versioned migrations for production.

## Production hardening
This is a starter implementation, not a production-hardened service. Add refresh-token rotation/revocation, request schema validation, rate limits, structured logging, upload scanning and signed object-storage URLs, persistent read/delivery receipts, block/report controls, integration tests, and a Redis Socket.IO adapter before horizontal scaling.


### Development server
`npm run dev` runs the TypeScript server through Nodemon. Nodemon watches the `src` directory and restarts the server when TypeScript files change.
