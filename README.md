# Online Complaint Registration & Management System

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application that simplifies complaint
handling and improves transparency between **users, agents and administrators**.

## Features
- **JWT authentication** with bcrypt password hashing
- **Role-based access control** (User / Agent / Admin) enforced by middleware on every endpoint
- **Users:** register, file complaints, track status, chat with the assigned agent, leave feedback
- **Agents:** see assigned complaints, update progress, chat with users
- **Admins:** system stats, assign agents, filter/delete complaints
- **Polling-based chat** on each complaint (refreshes every 4 seconds)
- Validation (`express-validator`), `helmet` + CORS, centralised error handling, request logging
- MongoDB indexes on frequently queried fields (`status`, `email`, `user`, `agent`)
- Mongoose population for optimised data retrieval
- Responsive React UI (Bootstrap) with a civic navy/amber theme, toast alerts, React Context for global state

## Project structure
```
backend/    Express API (models, controllers, routes, middleware, seed script)
frontend/   React app (pages, components, Auth & Complaint context)
render.yaml Optional blueprint for deploying the API on Render
```

## 1. Run locally

**Prerequisites:** Node.js v18+, npm, and MongoDB (local or a free MongoDB Atlas cluster).

```bash
# Backend
cd backend
npm install
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm run seed                # creates demo accounts (see below)
npm run dev                 # API on http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env        # REACT_APP_API_URL=http://localhost:5000/api
npm start                   # app on http://localhost:3000
```

### Demo accounts (created by `npm run seed`)
| Role  | Email            | Password   |
|-------|------------------|------------|
| Admin | admin@civic.com  | Admin@123  |
| Agent | agent@civic.com  | Agent@123  |
| User  | user@civic.com   | User@123   |

Change these before putting the app on the public internet. Public sign-up only creates
**User** or **Agent** accounts; admins are created through the seed script.

### Suggested walkthrough
1. Log in as **user** → file a complaint.
2. Log in as **admin** → assign the complaint to the agent.
3. Log in as **agent** → open it, chat, set status to *Resolved*.
4. Back as **user** → submit feedback on the resolved complaint.

## 2. Publish it on the web (your own public link)

You get a normal public URL (for example `https://your-app.netlify.app`) by hosting the three parts on free tiers:

1. **Database – MongoDB Atlas:** create a free M0 cluster, add a database user, allow network access
   (`0.0.0.0/0` for a student project), and copy the connection string.
2. **Backend – Render (or Railway):** push this repo to GitHub, create a *Web Service* with root
   directory `backend`, build `npm install`, start `npm start`. Set environment variables:
   `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL` (your frontend URL, set after step 3).
   Then open the service shell and run `npm run seed` once.
3. **Frontend – Netlify or Vercel:** import the repo, set the base/root directory to `frontend`,
   build command `npm run build`, publish directory `build`, and set
   `REACT_APP_API_URL=https://<your-render-service>.onrender.com/api`.
   SPA routing files (`public/_redirects`, `vercel.json`) are already included.
4. Go back to Render and set `CLIENT_URL` to the final frontend URL, then redeploy the API.

## API overview
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Any logged-in user |
| POST | `/api/complaints` | User |
| GET | `/api/complaints` | Role-aware (own / assigned / all) |
| GET | `/api/complaints/:id` | Owner, assigned agent, admin |
| PUT | `/api/complaints/:id/status` | Assigned agent, admin |
| PUT | `/api/complaints/:id/assign` | Admin |
| DELETE | `/api/complaints/:id` | Admin |
| GET/POST | `/api/chat/:complaintId` | Owner, assigned agent, admin |
| GET/POST | `/api/feedback/:complaintId` | Owner posts (resolved only); participants read |
| GET | `/api/admin/stats`, `/agents`, `/users` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |

## Possible extensions
- Replace polling with **Socket.io** for true real-time chat
- File/photo attachments on complaints with **multer** and cloud storage
- Email notifications (nodemailer is wired in; add SMTP credentials to `.env` to enable)
- Admin analytics charts, pagination and search
