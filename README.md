# GRIDWATCH GH API

Express and PostgreSQL API for GRIDWATCH GH.

## Requirements

- Node.js
- PostgreSQL

## Local setup

1. Create a PostgreSQL database and apply [`database/schema.sql`](./database/schema.sql).
2. Create a `.env` file in this directory:

   ```env
   DATABASE_URL=postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE
   JWT_SECRET=replace-with-a-long-random-secret
   PORT=3000
   ```

3. Install dependencies and start the API:

   ```powershell
   npm install
   npm start
   ```

The API listens on `PORT` (3000 by default). Keep `.env` private and never commit credentials.

## Routes

- `/api/auth` — registration, login, and authenticated profile management
- `/api/reports` — outage report submission, listing, search, and filtering
- `/api/confirmation` — confirm outage reports
- `/api/admin` — admin report moderation, safety tips, and statistics
- `/api/tips`, `/api/advisories`, `/api/summary`, `/api/bookmarks` — public information and user bookmarks

The first administrator must be promoted directly in PostgreSQL after registering:

```sql
UPDATE users SET role = 'admin' WHERE email = 'the-admin-email@example.com';
```

Log in again after promotion so the new token contains the admin role.
