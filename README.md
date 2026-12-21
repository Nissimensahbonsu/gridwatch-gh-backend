# GRIDWATCH GH

## 1. Project Overview

GRIDWATCH GH is a web-based platform that helps people in Ghana report and keep track of electricity outages in their communities.

This repository contains the API and database setup used by the frontend. The API supports user accounts and profiles, outage reports and confirmations, safety tips and bookmarks, area summaries, advisories, and administrator functions.

### Technologies Used

- **Frontend:** HTML, CSS and JavaScript
- **Backend:** Node.js and Express.js
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** bcrypt
- **Deployment:** GitHub Pages and Render

## 2. Deployment Links

| Component | Deployment Link |
| --- | --- |
| Frontend app (GitHub Pages) | [Open app](https://nissimensahbonsu.github.io/gridwatch-gh-frontend/) |
| Backend API (Render) | [Open API](https://gridwatch-gh-backend-r968.onrender.com/) |
| Frontend repository | [View repository](https://github.com/Nissimensahbonsu/gridwatch-gh-frontend) |
| Backend repository | [View repository](https://github.com/Nissimensahbonsu/gridwatch-gh-backend) |

## 3. Login Details

Users can register their own accounts. Administrator access is restricted to accounts with the `admin` role.

**Test User Account**

- Email: [Add test user email]
- Password: [Add test user password]

**Administrator Account**

- Email: [Add admin email]
- Password: [Add admin password]

Replace these placeholders with working test credentials before submission. Do not commit real passwords or environment files.

## 4. Feature Checklist (with ✅ or ❌ for each requirement)

### User Accounts and Profiles

- ✅ Register and log in users with hashed passwords.
- ✅ Authenticate protected routes with JWTs.
- ✅ Retrieve and update profile details.
- ✅ Store the user's region, district and community.

### Outage Reporting and Updates

- ✅ Create and retrieve outage reports.
- ✅ Search and filter reports by location, description and status.
- ✅ Accept confirmations from other users and prevent duplicate confirmations.

### Community Features

- ✅ Retrieve and filter safety tips.
- ✅ Save and retrieve user bookmarks.
- ✅ Return outage summaries grouped by area.
- ✅ Publish and retrieve electricity advisories.

### Administration

- ✅ Restrict administrator routes by role.
- ✅ View dashboard statistics and outage reports.
- ✅ Update outage report statuses.
- ✅ Publish safety tips and advisories.

The frontend and backend flows have been checked with a mock database. A live PostgreSQL and deployment check should be completed before submission.

## 5. Installation Instructions

### Prerequisites

- Node.js and npm
- PostgreSQL
- A code editor such as Visual Studio Code

### Step 1: Get the Backend

Clone the backend repository:

```powershell
git clone YOUR_BACKEND_REPOSITORY_URL
cd BACKEND_REPOSITORY_FOLDER
```

### Step 2: Install Dependencies

```powershell
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend directory:

```env
DATABASE_URL=YOUR_POSTGRESQL_CONNECTION_STRING
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
DATABASE_SSL=false
PORT=3000
```

Set `DATABASE_SSL=false` only when using a local PostgreSQL database without TLS. Keep `.env` private and never commit it.
Hosted PostgreSQL connections use certificate-verified TLS by default. If the provider requires a private certificate authority, set `DATABASE_SSL_CA` to its PEM certificate.

### Step 4: Set Up the Database

1. Create a PostgreSQL database.
2. Open `database/schema.sql` in a PostgreSQL client and execute it.
3. Confirm that `DATABASE_URL` points to this database.

When the API starts, it adds three default safety tips if they are not already in the database. Those tips are available for users to bookmark.

### Step 5: Start the Backend

```powershell
npm start
```

The API listens on port 3000 by default, or on the port specified by `PORT`.

To promote the first administrator, register the account and run this query in PostgreSQL, replacing the email with that account's email:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin-email@example.com';
```

Log in again after promotion so the JWT contains the administrator role.

### Step 6: Connect the Frontend

Set the API URL in the frontend's `js/config.js` to:

```javascript
window.GRIDWATCH_API_URL = 'http://localhost:3000/api';
```

Then serve the frontend folder with Live Server or another static web server.

## 6. AI Accountability & Attribution Log

AI tools were used occasionally during development, mainly to explain concepts and help troubleshoot coding issues. They were not used to build the entire application.

| AI Tool | Purpose | My Contribution |
| --- | --- | --- |
| ChatGPT | Explain some Node.js, Express and PostgreSQL concepts. | I reviewed the explanations and applied what I understood to my code. |
| ChatGPT | Help identify and troubleshoot backend errors. | I checked suggested corrections and tested the routes. |
| ChatGPT | Clarify frontend and backend communication. | I implemented and connected the frontend pages with the backend functionality. |

### Personal Reflection

During development, I had difficulties connecting the frontend to the backend, especially when working with authenticated routes. I learned that creating a backend route does not automatically make a feature appear on the website. The frontend must send the right request and use the response to update the page. Working through this helped me understand how the parts of a web application connect.

## 7. Conclusion

The GRIDWATCH GH API connects the website to PostgreSQL and provides the routes used to report outages, share community updates and manage the application. Developing the backend helped me improve my understanding of Node.js, Express, databases and authentication.
