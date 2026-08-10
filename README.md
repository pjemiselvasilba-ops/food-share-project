# 🍱 FoodShare — Smart Food Sharing & Donation Platform

A full-stack MERN application with separate Donor and NGO login portals.

---

## ⚡ QUICK SETUP (Run before Saturday)

### Step 1 — Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Server starts at → http://localhost:5000

### Step 2 — Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm run dev
```
App opens at → http://localhost:5173

### Step 3 — MongoDB
Make sure MongoDB is running locally:
```bash
# Windows: start MongoDB service from Services panel
# OR run: mongod
```

---

## 🔐 Login URLs (Separate Pages!)

| Role  | URL              | Theme      |
|-------|------------------|------------|
| Donor | /login/donor     | 🟢 Green   |
| NGO   | /login/ngo       | 🟠 Terracotta |
| Admin | /admin/dashboard | (seed manually) |

---

## 📁 Project Structure

```
kindred-kitchen/
├── backend/
│   ├── config/         → db.js (MongoDB connection)
│   ├── models/         → User.js, Food.js, Request.js
│   ├── controllers/    → authController, foodController,
│   │                     requestController, adminController
│   ├── middleware/     → authMiddleware.js (JWT + role check)
│   ├── routes/         → authRoutes, foodRoutes,
│   │                     requestRoutes, adminRoutes
│   ├── uploads/        → food images stored here
│   ├── .env.example
│   └── server.js       → entry point
│
└── frontend/
    └── src/
        ├── api/        → axios.js (JWT interceptor)
        ├── context/    → AuthContext.jsx (global auth state)
        ├── components/ → Navbar.jsx, ProtectedRoute.jsx
        └── pages/
            ├── Home.jsx          → landing + portal selection
            ├── DonorLogin.jsx    → 🟢 Donor login (SEPARATE)
            ├── NGOLogin.jsx      → 🟠 NGO login (SEPARATE)
            ├── Signup.jsx        → register with role selection
            ├── donor/            → AddFood, MyDonations
            ├── ngo/              → AvailableFood, MyRequests
            └── admin/            → AdminDashboard
```

---

## 🗄️ Database Collections

### User
```json
{ name, email, password (hashed), role: "Donor|NGO|Admin" }
```

### Food
```json
{ foodName, quantity, expiryTime, location, image,
  donorId (ref: User), status: "Available|Requested|Collected" }
```

### Request
```json
{ foodId (ref: Food), ngoId (ref: User),
  status: "Pending|Accepted|Collected|Rejected" }
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint          | Access  |
|--------|-------------------|---------|
| POST   | /api/auth/signup  | Public  |
| POST   | /api/auth/login   | Public  |
| POST   | /api/auth/logout  | Public  |
| GET    | /api/auth/profile | Any     |

### Food
| Method | Endpoint              | Access |
|--------|-----------------------|--------|
| POST   | /api/food/add         | Donor  |
| GET    | /api/food/my-donations| Donor  |
| GET    | /api/food/available   | NGO    |
| GET    | /api/food/all         | Admin  |
| DELETE | /api/food/:id         | Admin  |

### Requests
| Method | Endpoint                   | Access     |
|--------|----------------------------|------------|
| POST   | /api/requests/create       | NGO        |
| GET    | /api/requests/my-requests  | NGO        |
| PUT    | /api/requests/:id/accept   | Donor      |
| PUT    | /api/requests/:id/collected| NGO/Donor  |
| GET    | /api/requests/all          | Admin      |

### Admin
| Method | Endpoint             | Access |
|--------|----------------------|--------|
| GET    | /api/admin/stats     | Admin  |
| GET    | /api/admin/users     | Admin  |
| DELETE | /api/admin/users/:id | Admin  |
| DELETE | /api/admin/inactive  | Admin  |

---

## 🌊 Project Flow

```
User hits / → Sees Donor / NGO portal cards
       ↓
Clicks "Login as Donor" → /login/donor (GREEN theme)
Clicks "Login as NGO"   → /login/ngo  (ORANGE theme)
       ↓
JWT issued on login → stored in localStorage
       ↓
Donor adds food → Food stored in MongoDB (status: Available)
       ↓
NGO views /ngo/available-food → sees Available items
NGO clicks "Request" → Request created, food status → Requested
       ↓
Donor sees request → accepts it → status → Accepted
NGO marks collected → status → Collected
       ↓
Admin sees all of this in /admin/dashboard with live stats
```

---

## 🧠 Viva Key Points

1. **JWT is stateless** — no session on server, token decoded on every request
2. **bcrypt hashes passwords** — one-way, cannot be reversed
3. **role in JWT payload** — authMiddleware checks it for every protected route
4. **status field** ties all modules together (Available → Requested → Collected)
5. **Separate login pages** — both use the same /api/auth/login endpoint,
   but pass `role` in the request body to enforce the correct portal
