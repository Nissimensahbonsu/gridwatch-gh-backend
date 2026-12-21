# GridWatch GH — Backend

## Project Overview

This repository contains the server for GRIDWATCH GH. The Express API handles account registration and login, outage reports and confirmations, safety tips and bookmarks, area summaries, advisories, and administrator actions. PostgreSQL stores the application data, and bcrypt hashes user passwords.

## Live Links & Repositories

- **API base URL (Render):** [https://gridwatch-gh-backend-r968.onrender.com/api](https://gridwatch-gh-backend-r968.onrender.com/api)
- **API health check:** [https://gridwatch-gh-backend-r968.onrender.com/api/health](https://gridwatch-gh-backend-r968.onrender.com/api/health)
- **Server root:** [https://gridwatch-gh-backend-r968.onrender.com/](https://gridwatch-gh-backend-r968.onrender.com/)
- **Frontend app (GitHub Pages):** [https://nissimensahbonsu.github.io/gridwatch-gh-frontend/](https://nissimensahbonsu.github.io/gridwatch-gh-frontend/)
- **Backend code (GitHub):** [https://github.com/Nissimensahbonsu/gridwatch-gh-backend](https://github.com/Nissimensahbonsu/gridwatch-gh-backend)

The server root returns a welcome message. The health endpoint checks that database initialization has completed and that PostgreSQL is responding.

## Test Login Details

- **Administrator:** Register an account, then promote it using the SQL command in the setup instructions. Keep the demo password private; do not put it in this README or commit it to GitHub.
- **Regular user:** Sign up through the website with an email and password, then use those details to log in.

## Feature Checklist

### Accounts and Profiles

- ✅ Register and log in; passwords are hashed with bcrypt.
- ✅ Authenticate protected routes with JWTs.
- ✅ Retrieve and update profile details.
- ✅ Change a password while signed in after confirming the current password.
- ✅ Administrators can set a temporary password for a user who cannot sign in; the user should change it after signing in.
- ✅ The frontend clears the stored token on logout; there is no separate API logout route.

### Outage Reports

- ✅ Submit and list outage reports.
- ✅ Search and filter reports by location, description and status; results are ordered by report date.
- ✅ Confirm another user's report and prevent duplicate confirmations.
- ✅ Administrators can view reports and change their status.
- ✅ Administrators can delete outage reports.

### Safety Tips and Advisories

- ✅ List and filter safety tips by category or region.
- ✅ Bookmark tips and retrieve a user's saved tips.
- ✅ Add three default safety tips at API startup when they are not already in the database.
- ✅ Administrators can publish safety tips and advisories; users can view published advisories.
- ✅ Administrators can edit and delete published advisories.

### Administration and Database

- ✅ Restrict administrator routes by role and provide dashboard statistics.
- ✅ Create missing database tables automatically at startup and add default safety tips.
- ✅ Check API and database readiness at `/api/health`.

## How to Run on Your Computer

### Requirements

- Node.js and npm
- PostgreSQL

### 1. Install packages

From the backend folder, run:

```powershell
npm install
```

### 2. Configure the database

Create a PostgreSQL database and a `.env` file in the backend folder:

```env
DATABASE_URL=postgresql://YOUR_USERNAME:YOUR_PASSWORD@YOUR_HOST:5432/YOUR_DATABASE
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
PORT=3000
DATABASE_SSL=false
```

Use `DATABASE_SSL=false` only for local PostgreSQL without TLS. Hosted PostgreSQL connections use certificate-verified TLS by default. If your provider requires a private CA, configure `DATABASE_SSL_CA`. Keep `.env` private and never commit it.

### 3. Start the server

```powershell
npm start
```

The start script runs `index.js`. On startup, the API creates any missing tables from `database/schema.sql` and inserts the default safety tips if they are missing. The schema uses `IF NOT EXISTS`; it does not migrate or alter tables that already exist. The API listens on port 3000 by default, or on the port set in `PORT`.

### 4. Set up an administrator

Register the account through the website, then promote it in PostgreSQL by replacing the example email:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-admin-email@example.com';
```

Log in again after promotion so the JWT includes the administrator role.

## AI Accountability & Attribution Log

AI was used occasionally for explanations and troubleshooting, not to build the entire application.

| AI Tool | What It Helped With | What I Checked or Changed |
| :--- | :--- | :--- |
| ChatGPT | Explaining Node.js, Express, JWT and database concepts. | I reviewed the explanations and applied the relevant changes to the project. |
| ChatGPT | Troubleshooting frontend-to-backend requests and route errors. | I checked the API behavior using mock data and reviewed the resulting changes. |
| ChatGPT | Improving project documentation. | I checked that the README describes the routes and setup that are actually in the code. |
| GitHub Copilot | Debugging backend API routes and frontend-to-backend request issues. | I reviewed the suggestions and checked behavior with mock API and database data. |

**Personal Reflection:** One challenge was getting authenticated frontend requests to work with the API. I learned that the frontend, route handlers and database queries all need to agree on the request fields and response format. I also learned to check stored report data using the correct table name, `outage_reports`, and to keep administrator access separate from regular user registration.
