# 🩺 LivCare — Doctor Appointment Booking System

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application that enables patients to find doctors, book appointments online, and manage consultations — with dedicated dashboards for Patients, Doctors, and Admins.

---

## 📌 Project Description

The **Doctor Appointment Booking System** digitizes the traditional appointment booking process. Instead of physically visiting a hospital and waiting in queues, patients can browse verified doctors, view their specializations and fees, and book appointments instantly from anywhere.

The system supports **three user roles**:

| Role | Capabilities |
|------|-------------|
| **Patient** | Register, browse doctors, book appointments, view appointment history & status |
| **Doctor** | View incoming appointment requests, approve/reject/complete appointments |
| **Admin** | View system-wide analytics, manage all users (change roles, delete), manage all appointments |

### Key Features
- 🔐 Secure authentication with JWT tokens and bcrypt password hashing
- 👨‍⚕️ Doctor listing with specialization, experience, and consultation fees
- 📅 Online appointment booking with date, time, and reason
- 📊 Role-based dashboards with real-time stats
- 🔧 Full admin panel with user & appointment CRUD operations
- 📱 Responsive design — works on desktop, tablet, and mobile
- ✨ Premium dark glassmorphism UI with smooth animations

---

## 🛠️ Technologies Used

### Core Stack (MERN)

| Technology | Role | Why Used |
|-----------|------|----------|
| **MongoDB** | Database | NoSQL document database — flexible schema for different user types (patient vs doctor fields), stores data as JSON-like documents, scales easily |
| **Express.js** | Backend Framework | Lightweight Node.js framework for building RESTful APIs with middleware support for auth, CORS, and JSON parsing |
| **React.js** | Frontend Library | Component-based UI library with Virtual DOM for fast rendering, hooks for state management, and React Router for SPA navigation |
| **Node.js** | Runtime Environment | Runs JavaScript on the server — enables one language (JavaScript) across the entire stack with non-blocking I/O for handling concurrent requests |

### Supporting Libraries

| Library | Purpose |
|---------|---------|
| **Mongoose** | MongoDB ODM — schema validation, model methods, clean database query API |
| **bcryptjs** | Hashes passwords before storing — protects user data even if database is compromised |
| **jsonwebtoken (JWT)** | Generates signed tokens for stateless authentication — sent with each API request |
| **cors** | Enables cross-origin requests between frontend (port 5173) and backend (port 5000) |
| **dotenv** | Loads environment variables from `.env` file — keeps secrets out of source code |
| **nodemon** | Auto-restarts backend server on file changes during development |
| **Vite** | Ultra-fast frontend build tool with Hot Module Replacement (HMR) |
| **Axios** | HTTP client for making API calls from React to Express backend |
| **React Router DOM** | Client-side routing for seamless page navigation without full reloads |

---

## 🏗️ Architecture

This project follows a **RESTful API** architecture with an **MVC (Model-View-Controller)** design pattern.

```
┌──────────────────────────────────────────────┐
│            BROWSER (User Interface)          │
│          http://localhost:5173               │
│  ┌────────────────────────────────────────┐  │
│  │      React Frontend (VIEW Layer)      │  │
│  │  Pages: Home, Login, Register,        │  │
│  │  Doctors, BookAppointment,            │  │
│  │  PatientDashboard, DoctorDashboard,   │  │
│  │  AdminDashboard                       │  │
│  └───────────────┬────────────────────────┘  │
└──────────────────┼───────────────────────────┘
                   │ Axios HTTP Requests (JSON)
                   ▼
┌──────────────────────────────────────────────┐
│      Express.js Backend (CONTROLLER Layer)   │
│          http://localhost:5000               │
│  Routes → Controllers → Middleware (JWT)     │
│  /api/auth, /api/doctors,                    │
│  /api/appointments, /api/admin               │
└──────────────────┬───────────────────────────┘
                   │ Mongoose Queries
                   ▼
┌──────────────────────────────────────────────┐
│         MongoDB (MODEL Layer)                │
│  mongodb://127.0.0.1:27017/doctor_booking    │
│  Collections: users, appointments            │
└──────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
Booking Management System/
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register & Login logic
│   │   ├── doctorController.js    # Doctor listing logic
│   │   ├── appointmentController.js # Booking & status logic
│   │   └── adminController.js     # Admin CRUD & stats
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT verify, admin/doctor guards
│   ├── models/
│   │   ├── User.js                # User schema (patient/doctor/admin)
│   │   └── Appointment.js         # Appointment schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── appointmentRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   └── generateToken.js       # JWT token generator
│   ├── .env                       # Environment variables
│   ├── server.js                  # Express entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Role-aware navigation
│   │   │   └── Footer.jsx         # Footer component
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Global auth state
│   │   ├── pages/
│   │   │   ├── Home.jsx           # Landing page with hero
│   │   │   ├── Login.jsx          # Login form
│   │   │   ├── Register.jsx       # Registration with role select
│   │   │   ├── Doctors.jsx        # Doctor listing
│   │   │   ├── BookAppointment.jsx # Booking form
│   │   │   ├── PatientDashboard.jsx
│   │   │   ├── DoctorDashboard.jsx
│   │   │   └── AdminDashboard.jsx # Tabbed admin panel
│   │   ├── App.jsx                # Router & protected routes
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Premium design system
│   └── package.json
│
└── README.md
```

---

## 🔗 API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login & get JWT token |

### Doctors
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/doctors` | Public | Get all doctors |
| GET | `/api/doctors/:id` | Public | Get doctor by ID |

### Appointments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/appointments` | Patient | Book new appointment |
| GET | `/api/appointments` | Authenticated | Get user's appointments (role-aware) |
| PUT | `/api/appointments/:id/status` | Doctor/Admin | Update appointment status |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin | Get dashboard statistics |
| GET | `/api/admin/users` | Admin | Get all users |
| PUT | `/api/admin/users/:id/role` | Admin | Update user role |
| DELETE | `/api/admin/users/:id` | Admin | Delete a user |
| GET | `/api/admin/appointments` | Admin | Get all appointments |
| DELETE | `/api/admin/appointments/:id` | Admin | Delete an appointment |

---

## ⚙️ Prerequisites

- **Node.js** (v16 or higher) — [Download](https://nodejs.org/)
- **MongoDB** (local instance) — [Download](https://www.mongodb.com/try/download/community)
- **MongoDB Compass** (GUI for database) — [Download](https://www.mongodb.com/products/compass)

---

## 🚀 How to Run

### 1. Clone / Navigate to the project
```bash
cd "Booking Management system"
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Start MongoDB
Make sure MongoDB is running locally (MongoDB Compass → Connect to `mongodb://127.0.0.1:27017`)

### 5. Run the Application
Open **two separate terminals**:

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

### 6. Open in Browser
```
http://localhost:5173/
```

---

## 👤 Creating an Admin User

1. Register a normal account at `http://localhost:5173/register`
2. Open **MongoDB Compass** → Connect to `mongodb://127.0.0.1:27017`
3. Navigate to `doctor_booking` database → `users` collection
4. Find your user document and edit the `role` field from `"patient"` to `"admin"`
5. Click **Update** → Login again at `http://localhost:5173/login`
6. You will be redirected to the **Admin Dashboard**

---

## 🧪 Test Flow

1. **Register a Doctor** — Select "Doctor" role, fill specialization & fee
2. **Register a Patient** — Default role is Patient
3. **Patient** → Browse Doctors → Book Appointment
4. **Doctor** → Login → View request → Approve/Reject
5. **Admin** → Login → Manage users, appointments, view analytics

---

## 🔒 Environment Variables

The `backend/.env` file contains:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/doctor_booking
JWT_SECRET=supersecret_key_for_dev_only
```

> ⚠️ **Note:** Change `JWT_SECRET` to a strong random string before deploying to production.

---

## 📄 License

This project is built for educational purposes.
