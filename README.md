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
   DATABASE_SSL=false
   PORT=3000
   ```

   Set `DATABASE_SSL=false` only for local PostgreSQL without TLS. Hosted
   PostgreSQL uses certificate-verified TLS by default. If your provider uses
   a private CA, set `DATABASE_SSL_CA` to the CA PEM (use `\\n` for line breaks
   when entering it as one environment-variable value).

3. Install dependencies, run the tests, and start the API:

   ```powershell
   npm install
   npm test
   npm start
   ```

The route tests mock database calls and do not change the configured database.

The API listens on `PORT` (3000 by default). Keep `.env` private and never commit credentials.

The deployed API is available at
[`https://gridwatch-gh-backend-r968.onrender.com/`](https://gridwatch-gh-backend-r968.onrender.com/).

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
