# StoreRate — Full Stack Store Rating Platform

A complete web application for submitting and managing store ratings, built with **Express.js**, **PostgreSQL**, and **React**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| Frontend | React (Vite) |
| Auth | JWT + bcryptjs |
| Validation | express-validator (backend) + custom hooks (frontend) |

---

## Project Structure

```
store-rating-app/
├── backend/
│   ├── config/db.js          # PostgreSQL connection pool
│   ├── db/schema.sql         # Database schema + seed
│   ├── middleware/auth.js    # JWT authenticate + authorize
│   ├── routes/
│   │   ├── auth.js           # Login, signup, /me, seed
│   │   ├── admin.js          # Admin: users, stores, dashboard
│   │   ├── user.js           # User: stores, ratings, password
│   │   └── storeOwner.js     # Owner: dashboard, password
│   ├── server.js             # Express app entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/axios.js          # Axios instance + interceptors
    │   ├── contexts/AuthContext  # Global auth state
    │   ├── components/
    │   │   ├── Layout.jsx        # Sidebar + main layout
    │   │   ├── ProtectedRoute    # Role-based route guard
    │   │   ├── SortableTable     # Reusable sortable table
    │   │   └── StarRating.jsx    # Interactive + display star component
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── admin/            # Dashboard, UserList, StoreList, AddUser, AddStore, UserDetail
    │   │   ├── user/             # StoreList (with rating modal), ChangePassword
    │   │   └── storeOwner/       # Dashboard, ChangePassword
    │   ├── App.jsx               # Router + role-based routes
    │   └── index.css             # Full design system (CSS variables)
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

---

## Setup & Run

### 1. Clone / extract the project

```bash
cd store-rating-app
```

### 2. Database Setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE store_rating_db;"

# Run the schema
psql -U postgres -d store_rating_db -f backend/db/schema.sql
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:5173
```

```bash
# Start the backend
npm run dev
```

### 4. Seed the Admin User

After the server is running, seed the default admin:

```bash
curl -X POST http://localhost:5000/api/auth/seed
```

This creates:
- **Email:** `admin@storerating.com`
- **Password:** `Admin@1234`

### 5. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the frontend (Vite dev server)
npm run dev
```

Visit: **http://localhost:5173**

---

## User Roles & Default Credentials

| Role | How to access | Default |
|---|---|---|
| **Admin** | Created via seed | admin@storerating.com / Admin@1234 |
| **Normal User** | Self-register at /signup | — |
| **Store Owner** | Created by Admin | Set by Admin |

---

## Feature Checklist

### System Administrator
- [x] Dashboard: total users, stores, ratings
- [x] List all users with filters (name, email, address, role)
- [x] List all stores with filters (name, email, address)
- [x] View user detail (includes store rating for store owners)
- [x] Add users (admin / normal / store owner)
- [x] Add stores (with optional owner assignment)
- [x] Sortable columns on all tables
- [x] Logout

### Normal User
- [x] Sign up via registration page
- [x] Login / Logout
- [x] Browse all stores (card grid layout)
- [x] Search stores by name & address
- [x] See overall rating + own submitted rating per store
- [x] Submit rating (1–5 stars) via modal
- [x] Modify existing rating
- [x] Change password

### Store Owner
- [x] Login / Logout
- [x] Dashboard: store info + average rating
- [x] Table of all users who rated the store
- [x] Change password

### Form Validations
- [x] Name: 20–60 characters
- [x] Address: max 400 characters
- [x] Password: 8–16 chars, ≥1 uppercase, ≥1 special character
- [x] Email: standard format validation
- [x] Validated on both frontend (instant) and backend (express-validator)

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Access |
|---|---|---|
| POST | `/signup` | Public |
| POST | `/login` | Public |
| GET | `/me` | Authenticated |
| POST | `/seed` | Dev only |

### Admin (`/api/admin`) — requires `role: admin`
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | Stats: users, stores, ratings |
| GET | `/users` | List users (filterable) |
| GET | `/users/:id` | User detail |
| POST | `/users` | Create user |
| GET | `/stores` | List stores (filterable) |
| POST | `/stores` | Create store |
| GET | `/store-owners` | List store owner users |

### User (`/api/user`) — requires `role: user`
| Method | Path | Description |
|---|---|---|
| GET | `/stores` | Browse stores with user rating |
| POST | `/ratings` | Submit rating |
| PUT | `/ratings/:id` | Modify rating |
| PUT | `/password` | Change password |

### Store Owner (`/api/store-owner`) — requires `role: store_owner`
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | Store info + raters |
| PUT | `/password` | Change password |

---

## Database Schema

```sql
users       (id, name, email, password_hash, address, role, created_at, updated_at)
stores      (id, name, email, address, owner_id → users.id, created_at, updated_at)
ratings     (id, user_id → users.id, store_id → stores.id, rating 1-5, created_at, updated_at)
            UNIQUE(user_id, store_id)  -- one rating per user per store
```

---

## Security Highlights

- Passwords hashed with **bcryptjs** (salt rounds: 10)
- **JWT** tokens with 24h expiry
- **Helmet.js** HTTP security headers
- **CORS** restricted to frontend origin
- Role-based middleware on every protected route
- SQL injection prevention via **parameterized queries**
- Input validation on both client and server

---

## Build for Production

```bash
# Frontend
cd frontend && npm run build
# Output: frontend/dist/

# Backend
cd backend
NODE_ENV=production node server.js
```
