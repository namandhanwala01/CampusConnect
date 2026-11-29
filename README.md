# 🎓 CampusConnect — Student Opportunity Management System

A complete, professional MERN Stack web application that connects students with internships, jobs, and other career opportunities — all managed through a beautiful admin dashboard.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Folder Structure](#folder-structure)
5. [Installation](#installation)
6. [MongoDB Atlas Setup](#mongodb-atlas-setup)
7. [Configure the .env File](#configure-the-env-file)
8. [Start the Application](#start-the-application)
9. [Seed Demo Data](#seed-demo-data)
10. [API Documentation](#api-documentation)
11. [Troubleshooting](#troubleshooting)

---

## 1. Project Overview

CampusConnect is a full-featured Student Opportunity Management System. Students can browse and apply for opportunities; admins can post and manage opportunities, view students, and update application statuses — all backed by MongoDB Atlas.

**Key Design Decisions:**
- The backend server **starts without crashing** even when MongoDB is not connected.
- API endpoints return a clear `503` error with a `dbStatus: 'disconnected'` flag when the DB is not available.
- Once you configure `MONGODB_URI`, **all APIs work without any code modifications**.

---

## 2. Features

### Student Features
- 🔐 Register & login with JWT authentication
- 👤 Complete profile management (academic details, skills, links)
- 🔍 Browse, search, and filter opportunities (type, location, work mode)
- 📄 View full opportunity details
- ✅ Apply with cover letter and additional info
- 📊 Track all applications with real-time status
- ↩️ Withdraw pending applications
- 🔒 Change password

### Admin Features
- 📈 Dashboard with charts (Recharts) and platform statistics
- ➕ Create, edit, delete opportunities
- 👥 View and manage all students (activate/deactivate)
- 📝 View all applications with filtering
- 🔄 Update application status (Pending → Under Review → Shortlisted → Accepted/Rejected)
- 📌 Add admin notes to applications

---

## 3. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| State/Auth | React Context API, JWT (localStorage) |
| HTTP Client | Axios |
| Charts | Recharts |
| Notifications | React Hot Toast |
| Icons | React Icons |
| Backend | Node.js, Express.js |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| Database | MongoDB Atlas, Mongoose ODM |
| Security | Helmet, CORS, express-rate-limit |
| Validation | express-validator |
| Dev Tools | Nodemon, Morgan |

---

## 4. Folder Structure

```
CampusConnect/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/            ← Reusable UI components (StatCard, Modal, etc.)
│   │   │   └── layout/
│   │   ├── context/
│   │   │   └── AuthContext.jsx  ← Auth state management
│   │   ├── layouts/
│   │   │   ├── StudentLayout.jsx
│   │   │   └── AdminLayout.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   └── RegisterPage.jsx
│   │   │   ├── student/
│   │   │   │   ├── StudentDashboard.jsx
│   │   │   │   ├── BrowseOpportunities.jsx
│   │   │   │   ├── OpportunityDetail.jsx
│   │   │   │   ├── MyApplications.jsx
│   │   │   │   └── StudentProfile.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── ManageOpportunities.jsx
│   │   │       ├── CreateOpportunity.jsx
│   │   │       ├── EditOpportunity.jsx
│   │   │       ├── ManageStudents.jsx
│   │   │       ├── StudentDetail.jsx
│   │   │       └── ManageApplications.jsx
│   │   ├── services/
│   │   │   ├── api.js          ← Axios instance + interceptors
│   │   │   └── index.js        ← All API service functions
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── config/
│   │   └── db.js              ← MongoDB connection module (Mongoose)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── opportunityController.js
│   │   ├── applicationController.js
│   │   ├── userController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── auth.js            ← JWT protect, adminOnly, studentOnly, requireDB
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── models/
│   │   ├── User.js            ← Mongoose schema (student + admin)
│   │   ├── Opportunity.js     ← Mongoose schema
│   │   └── Application.js     ← Mongoose schema (unique index prevents duplicates)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── opportunityRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── userRoutes.js
│   │   └── dashboardRoutes.js
│   ├── scripts/
│   │   └── seed.js            ← Demo data seed script (DO NOT RUN until DB is configured)
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 5. Installation

### Prerequisites
- Node.js v18 or later
- npm v9 or later
- A MongoDB Atlas account (free tier works)

### Clone & Install

```bash
# 1. Navigate to the project
cd CampusConnect

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## 6. MongoDB Atlas Setup

> ⚠️ **You must do this yourself.** The application will not connect to any database automatically.

### Step-by-Step:

**1. Create MongoDB Atlas Account**
- Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
- Sign up for a free account

**2. Create a Cluster**
- Click **Build a Database** → Choose **Free (M0)** tier
- Select your preferred cloud provider and region
- Click **Create**

**3. Set Up Database Access (MongoDB User)**
- Go to **Security → Database Access**
- Click **Add New Database User**
- Authentication Method: Password
- Set a username and strong password (save these!)
- Role: **Atlas Admin** (or **readWriteAnyDatabase**)
- Click **Add User**

**4. Set Up Network Access (IP Whitelist)**
- Go to **Security → Network Access**
- Click **Add IP Address**
- For development: Click **Allow Access From Anywhere** (adds `0.0.0.0/0`)
- For production: Add only your server's IP address
- Click **Confirm**

**5. Get Your Connection String**
- Go to **Clusters** → Click **Connect** on your cluster
- Choose **Connect your application**
- Driver: **Node.js**, Version: **5.5 or later**
- Copy the connection string. It looks like:
  ```
  mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
  ```
- Replace `<username>` and `<password>` with your database user credentials
- Add your database name before the `?`:
  ```
  mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/campusconnect?retryWrites=true&w=majority
  ```

---

## 7. Configure the .env File

> ✏️ **This is where you paste your MongoDB connection string.**

```bash
# In the backend/ directory:
cp .env.example .env
```

Then open `backend/.env` and fill in your values:

```env
PORT=5000
MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/campusconnect?retryWrites=true&w=majority
JWT_SECRET=choose_a_long_random_secret_string_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> ⚠️ **Never commit `backend/.env` to Git.** It is already in `.gitignore`.

### Verify with MongoDB Compass

1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Open Compass → Paste your connection string into the connection URI field
3. Click **Connect**
4. After seeding, you should see a `campusconnect` database with `users`, `opportunities`, and `applications` collections

---

## 8. Start the Application

### Start Backend

```bash
cd backend
npm run dev        # Development with nodemon (auto-restart)
# or
npm start          # Production
```

You should see:
```
═══════════════════════════════════════════════════════
  🎓 CampusConnect API Server
═══════════════════════════════════════════════════════
  🚀 Running at: http://localhost:5000
  💊 Health check: http://localhost:5000/api/health
═══════════════════════════════════════════════════════

  ✅ DATABASE: Connected (cluster0.xxxxx.mongodb.net)
```

### Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs at: **http://localhost:5173**

The Vite dev server proxies all `/api/*` requests to `http://localhost:5000`.

### Verify Connection

Visit **http://localhost:5000/api/health** in your browser. You should see:
```json
{
  "success": true,
  "message": "CampusConnect API is running",
  "database": {
    "status": "connected",
    "isConnected": true,
    "host": "cluster0.xxxxx.mongodb.net"
  }
}
```

---

## 9. Seed Demo Data

> ⚠️ **Only run this after your database is connected and working.**

```bash
cd backend
node scripts/seed.js
```

This creates:
- **1 Admin account**: `admin@campusconnect.com` / `Admin@123`
- **5 Student accounts**: `priya@student.com`, `rahul@student.com`, etc. (password: `Student@123`)
- **6 Opportunities**: From Google, Flipkart, Amazon, Razorpay, Swiggy, Zomato
- **7 Sample Applications**: With various statuses

---

## 10. API Documentation

Base URL: `http://localhost:5000/api`

### Auth Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register student |
| POST | `/auth/login` | Public | Login (student or admin) |
| GET | `/auth/me` | Private | Get current user |
| PUT | `/auth/change-password` | Private | Change password |

### Opportunity Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/opportunities` | Public | List all (supports `?search=&type=&locationType=&page=&limit=`) |
| GET | `/opportunities/:id` | Public | Get single opportunity |
| POST | `/opportunities` | Admin | Create opportunity |
| PUT | `/opportunities/:id` | Admin | Update opportunity |
| DELETE | `/opportunities/:id` | Admin | Delete opportunity |

### Application Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/applications` | Student | Apply for opportunity |
| GET | `/applications/my` | Student | Get my applications |
| PUT | `/applications/:id/withdraw` | Student | Withdraw application |
| GET | `/applications` | Admin | Get all applications |
| GET | `/applications/opportunity/:id` | Admin | Get by opportunity |
| PUT | `/applications/:id/status` | Admin | Update status |
| GET | `/applications/:id` | Private | Get single application |

### User Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/users/profile` | Student | Get own profile |
| PUT | `/users/profile` | Student | Update profile |
| GET | `/users/students` | Admin | Get all students |
| GET | `/users/students/:id` | Admin | Get student + applications |
| PUT | `/users/students/:id/toggle-status` | Admin | Activate/deactivate student |

### Dashboard Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/dashboard/admin` | Admin | Platform statistics + charts data |
| GET | `/dashboard/student` | Student | Student dashboard data |

### Health

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/health` | Public | Server + DB status |

---

## 11. Troubleshooting

### ❌ "Database not connected" error on all API calls
**Solution:** You haven't set up your `.env` file yet.
1. Copy `backend/.env.example` to `backend/.env`
2. Set your `MONGODB_URI` from MongoDB Atlas
3. Restart the backend: `npm run dev`

### ❌ MongoDB Atlas connection fails
**Possible causes:**
- Wrong username or password in the connection string (URL-encode special characters, e.g., `@` → `%40`)
- IP address not whitelisted in MongoDB Atlas → Add your IP or allow all (`0.0.0.0/0`)
- Wrong cluster hostname in the URI

### ❌ CORS error in browser
**Solution:** Ensure `CLIENT_URL` in `backend/.env` matches your frontend URL exactly (default: `http://localhost:5173`).

### ❌ Frontend shows blank page
**Solution:** 
```bash
cd frontend
npm install
npm run dev
```
Check browser console for errors.

### ❌ Port 5000 or 5173 already in use
Change the port in `backend/.env` (`PORT=5001`) and update the proxy in `frontend/vite.config.js`.

### ❌ Seed script fails
Ensure your `backend/.env` has a valid `MONGODB_URI` and the database user has write access.

### 🔑 Forgot seed credentials?
- Admin: `admin@campusconnect.com` / `Admin@123`
- Students: (email listed in `backend/scripts/seed.js`) / `Student@123`
- Re-run `node scripts/seed.js` to reset all data (it clears existing data first)
