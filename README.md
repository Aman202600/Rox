# StoreRate — Full-Stack Store Rating Application

A production-quality full-stack application for submitting and managing store ratings,
built with **Node.js + Express + MySQL + Sequelize** on the backend and **React + Vite**
on the frontend.

---

## 🛠 Tech Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Backend  | Node.js, Express.js, Sequelize ORM            |
| Database | MySQL 8+                                      |
| Auth     | JWT (Bearer tokens stored in localStorage)    |
| Frontend | React 18, React Router v6, Axios, Vite        |
| Styling  | Vanilla CSS (custom dark-theme design system) |

---

## 📁 Project Structure

```
Roxwiler/
├── backend/
│   ├── src/
│   │   ├── config/       → db.js (Sequelize connection)
│   │   ├── models/       → User.js, Store.js, Rating.js, index.js
│   │   ├── controllers/  → auth, admin, store, owner
│   │   ├── routes/       → auth.js, admin.js, user.js, owner.js
│   │   ├── middlewares/  → auth, role, validate
│   │   └── utils/        → helpers.js, seed.js
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/           → axios instance + API helpers
    │   ├── components/    → Navbar, Table, Modal, ProtectedRoute
    │   ├── context/       → AuthContext.jsx
    │   ├── pages/         → Login, Register, AdminDashboard,
    │   │                     UserDashboard, StoreOwnerDashboard
    │   └── utils/         → validators.js
    ├── index.html
    └── package.json
```

---

## ⚙️ Setup

### Prerequisites
- Node.js ≥ 18
- MySQL 8+ running locally (or via Docker)

---

### 1. Database Setup

```sql
CREATE DATABASE store_rating_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### 2. Backend

```bash
cd backend
npm install
```

Copy and configure environment variables:

```bash
copy .env.example .env     # Windows
# OR
cp .env.example .env       # Mac/Linux
```

Edit `.env` — set your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=store_rating_db
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=change_this_to_a_long_random_string
CLIENT_URL=http://localhost:5173
```

Start the backend (syncs DB schema automatically via `alter: true`):

```bash
npm run dev
# Server runs on http://localhost:5000
```

---

### 3. Seed the Database

After the backend is running and tables have been created:

```bash
npm run seed
```

This creates:

| Role        | Email             | Password    |
|-------------|-------------------|-------------|
| Admin       | admin@app.com     | Admin@1234  |
| Store Owner | owner@app.com     | Owner@1234  |
| User 1      | user1@app.com     | User1@1234  |
| User 2      | user2@app.com     | User2@1234  |
| User 3      | user3@app.com     | User3@1234  |

---

### 4. Frontend

```bash
cd ../frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

---

## 🔑 API Endpoints Reference

### Auth (public)
| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| POST   | /api/auth/register        | Register a new user      |
| POST   | /api/auth/login           | Login (returns JWT)      |
| POST   | /api/auth/logout          | Logout                   |
| PUT    | /api/auth/change-password | Change password (auth)   |

### Admin (role: admin)
| Method | Endpoint             | Description                   |
|--------|----------------------|-------------------------------|
| GET    | /api/admin/dashboard | Stats: users, stores, ratings |
| POST   | /api/admin/users     | Create user (any role)        |
| GET    | /api/admin/users     | List users (with filters)     |
| GET    | /api/admin/users/:id | User detail + avg rating      |
| POST   | /api/admin/stores    | Create store                  |
| GET    | /api/admin/stores    | List stores (with filters)    |

### User (role: user)
| Method | Endpoint          | Description                  |
|--------|-------------------|------------------------------|
| GET    | /api/stores       | List stores (searchable)     |
| POST   | /api/ratings      | Submit a rating              |
| PUT    | /api/ratings/:id  | Update an existing rating    |

### Store Owner (role: store_owner)
| Method | Endpoint              | Description                       |
|--------|-----------------------|-----------------------------------|
| GET    | /api/owner/dashboard  | Avg rating + list of user ratings |

---

## ✅ Validation Rules

| Field    | Rule                                                   |
|----------|--------------------------------------------------------|
| name     | 20–60 characters                                       |
| email    | Valid RFC email format                                 |
| password | 8–16 chars, ≥1 uppercase, ≥1 special character        |
| address  | Max 400 characters                                     |
| rating   | Integer 1–5                                            |

Validation is enforced on **both** backend (express-validator) and frontend (real-time).

---

## 🔐 Roles & Access

| Role         | Dashboard Route       | Capabilities                                 |
|--------------|-----------------------|----------------------------------------------|
| `admin`      | /admin/dashboard      | Full CRUD on users & stores, view stats       |
| `user`       | /user/dashboard       | Browse & rate stores                          |
| `store_owner`| /owner/dashboard      | View own store's ratings & avg, change password |

Wrong-role access redirects to the user's own dashboard.

---

## 🧪 Default Test Credentials

```
Admin:        admin@app.com   / Admin@1234
Store Owner:  owner@app.com   / Owner@1234
User:         user1@app.com   / User1@1234
```
