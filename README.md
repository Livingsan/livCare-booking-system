# LivCare — AI-Powered Doctor Appointment Booking System

LivCare is a full-stack MERN doctor appointment booking application that enables patients to find doctors, book appointments online, and manage consultations. It provides dedicated dashboards for Patients, Doctors, and Administrators, along with AI-powered health assistance and appointment insights.

The system digitizes the traditional appointment booking process by allowing patients to browse verified doctors, explore specializations and consultation fees, and manage appointments online.

---

## Preview

![LivCare Dashboard](screenshots/dashboard.jpg)

---

## Features

### Patient Management
- **Patient Registration & Login:** Create accounts and securely access the application.
- **Doctor Discovery:** Browse verified doctors and explore their specializations, experience, and consultation fees.
- **Online Appointment Booking:** Book appointments by selecting a doctor, date, time, and reason for consultation.
- **Appointment Tracking:** View appointment history and monitor booking statuses.
- **Patient Dashboard:** Access appointment information and relevant account statistics.

### Doctor Management
- **Doctor Registration:** Register with professional details, specialization, experience, and consultation fees.
- **Appointment Management:** View incoming appointment requests.
- **Appointment Status Control:** Approve, reject, and complete appointments.
- **Doctor Dashboard:** Monitor appointments and consultation activity.
- **Account Verification:** Doctor accounts require administrator approval before becoming available to patients.

### AI-Powered Health Assistance
- **AI Health Assistant:** AI-powered assistance for health-related questions.
- **Symptom Checker:** Preliminary symptom-related guidance.
- **No-Show Prediction:** AI-assisted insights into potential appointment no-shows.
- **Local AI Integration:** Uses Ollama with the Mistral model for locally hosted AI capabilities.

### Administration & Security
- **Admin Dashboard:** System-wide analytics and management.
- **User Management:** View, update roles, activate, deactivate, and delete user accounts.
- **Doctor Verification:** Approve or suspend doctor accounts.
- **Appointment Administration:** View and manage appointments across the application.
- **Secure Authentication:** JWT-based authentication with bcrypt password hashing.
- **Role-Based Access Control:** Separate permissions for Patients, Doctors, and Administrators.
- **Rate Limiting:** Login, registration, and AI endpoints are protected against abuse.
- **HTTP Security Headers:** Helmet middleware applied across all backend routes.

### User Interface
- **Responsive Design:** Supports desktop, tablet, and mobile screen sizes.
- **Modern Interface:** Premium dark glassmorphism design with smooth animations.

---

## Screenshots

### Dashboard
![LivCare Dashboard](screenshots/dashboard.jpg)

### Admin Panel
![LivCare Admin Panel](screenshots/admin-panel.jpg)

### AI Health Assistant
![LivCare AI Health Assistant](screenshots/ai-health-assistant.jpg)

### Appointment Management
![LivCare Appointment Management](screenshots/appointments.jpg)

---

## Tech Stack

### Core MERN Stack

| Technology | Purpose |
|---|---|
| **MongoDB** | NoSQL database for storing user and appointment information |
| **Express.js** | Backend framework for RESTful API development |
| **React.js** | Component-based frontend development |
| **Node.js** | JavaScript runtime for the backend |

### Supporting Technologies

| Technology | Purpose |
|---|---|
| **Mongoose** | MongoDB object modeling, schemas, and database operations |
| **bcryptjs** | Password hashing |
| **JSON Web Tokens (JWT)** | Token-based authentication |
| **Helmet** | HTTP security headers middleware |
| **express-rate-limit** | Rate limiting for auth and AI endpoints |
| **CORS** | Cross-origin request handling |
| **dotenv** | Environment variable management |
| **Nodemon** | Automatic backend restart during development |
| **Vite** | Frontend development server and build tool |
| **Axios** | HTTP communication between frontend and backend |
| **React Router DOM** | Client-side routing and navigation |
| **Ollama** | Local AI model runtime |
| **Mistral** | AI model used for local AI features |

---

## Architecture

LivCare follows a RESTful API architecture with an MVC-inspired backend organization.

The React frontend communicates with the Express.js backend through HTTP requests using Axios. The backend processes requests through routes, controllers, and authentication middleware, while Mongoose handles database operations with MongoDB.

```
┌──────────────────────────────────────────────┐
│              BROWSER / CLIENT                │
│                                              │
│             React Frontend                   │
│          Pages • Components • Context        │
│             localhost:5173                   │
└──────────────────────┬───────────────────────┘
                       │
                 Axios / JSON
                       │
                       ▼
┌──────────────────────────────────────────────┐
│             EXPRESS.JS BACKEND               │
│       Routes → Controllers → Middleware      │
│  Authentication • Authorization • API Logic  │
│             localhost:5000                   │
└──────────────────────┬───────────────────────┘
                       │
                Mongoose Queries
                       │
                       ▼
┌──────────────────────────────────────────────┐
│                  MONGODB                     │
│          Users • Appointments                │
│         doctor_booking database              │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│             LOCAL AI SERVICES                │
│          Ollama (Mistral model)              │
│       AI Health & Appointment Features       │
└──────────────────────────────────────────────┘
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher (npm included)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) or MongoDB Atlas
- [MongoDB Compass](https://www.mongodb.com/products/compass) *(Optional — database GUI)*
- [Ollama](https://ollama.com/) *(Optional — required only for AI features)*

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Livingsan/livCare-booking-system.git
cd livCare-booking-system
```

### 2. Configure Backend Environment

```bash
cd backend
```

Create your local `.env` file from the provided template:

**Windows PowerShell:**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

Open `backend/.env` and configure your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/doctor_booking
JWT_SECRET=your_strong_random_secret_key_here
CLIENT_URL=http://localhost:5173

# Optional: Development demo seeder password
DEMO_USER_PASSWORD=your_secure_dev_seed_password_here
```

> **Security Note:** Never commit your actual `.env` file to GitHub. Use a strong, cryptographically random `JWT_SECRET`.

### 3. Install Backend Dependencies

```bash
npm install
```

### 4. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

---

## Running the Application

### 1. Start MongoDB

Ensure MongoDB is running locally at:
```
mongodb://127.0.0.1:27017/doctor_booking
```
Or set `MONGO_URI` in your `.env` to a MongoDB Atlas connection string.

### 2. Start Ollama *(Optional — AI features only)*

```bash
ollama run mistral
```

Keep this terminal open while using AI features.

### 3. Start Backend

```bash
cd backend
npm run dev
```

Runs on `http://localhost:5000`

### 4. Start Frontend

Open a **separate terminal**:

```bash
cd frontend
npm run dev
```

Runs on `http://localhost:5173`

### 5. Open in Browser

```
http://localhost:5173
```

---

## Application Workflows

### Patient
1. Register a patient account.
2. Browse available verified doctors.
3. Select a doctor, date, time, and submit an appointment request.
4. Monitor appointment status through the patient dashboard.

### Doctor
1. Register using the Doctor role.
2. Wait for administrator approval (account starts as **Pending Verification**).
3. After approval, log in and manage incoming appointment requests.

### Administrator
1. Log in using an administrator account.
2. Review system-wide statistics on the Admin Dashboard.
3. Approve or suspend doctor accounts.
4. Manage users, roles, and appointments.

---

## Creating an Admin Account

The public registration endpoint creates Patient or Doctor accounts only. To create an Admin for local development:

1. Register a normal account through the application.
2. Open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017`.
3. Navigate to `doctor_booking` → `users` collection.
4. Find your user document and edit the `role` field to `"admin"`.
5. Log in again — you will have access to the Admin Dashboard.

> **Note:** This is a local development procedure only. Never expose database access or allow users to self-assign administrator privileges.

---

## API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT |

### Doctors

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/doctors` | Public | Retrieve all approved doctors |
| GET | `/api/doctors/:id` | Public | Retrieve a doctor by ID |

### Appointments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/appointments` | Patient | Book a new appointment |
| GET | `/api/appointments` | Authenticated | Retrieve role-aware appointments |
| PUT | `/api/appointments/:id/status` | Doctor / Admin | Update appointment status |

### Administration

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/stats` | Admin | Retrieve dashboard statistics |
| GET | `/api/admin/users` | Admin | Retrieve all users |
| PUT | `/api/admin/users/:id/role` | Admin | Update a user's role |
| PUT | `/api/admin/users/:id` | Admin | Update user or doctor profile details |
| PUT | `/api/admin/doctors/:id/approval` | Admin | Approve or suspend a doctor account |
| DELETE | `/api/admin/users/:id` | Admin | Delete a user |
| GET | `/api/admin/appointments` | Admin | Retrieve all appointments |
| DELETE | `/api/admin/appointments/:id` | Admin | Delete an appointment |

---

## Project Structure

```
livCare-booking-system/
│
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js        # Register & Login logic
│   │   ├── doctorController.js      # Doctor listing logic
│   │   ├── appointmentController.js # Booking & status logic
│   │   ├── adminController.js       # Admin CRUD & stats
│   │   └── aiController.js          # AI health & prediction logic
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT verify, role guards
│   ├── models/
│   │   ├── User.js                  # User schema (patient/doctor/admin)
│   │   └── Appointment.js           # Appointment schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── adminRoutes.js
│   │   └── aiRoutes.js
│   ├── utils/
│   │   └── generateToken.js         # JWT token generator
│   ├── seedDemo.js                  # Development demo data seeder
│   ├── .env.example                 # Environment variable template
│   ├── server.js                    # Express entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Global auth state
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── BookAppointment.jsx
│   │   │   ├── PatientDashboard.jsx
│   │   │   ├── DoctorDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── screenshots/
│   ├── dashboard.jpg
│   ├── admin-panel.jpg
│   ├── ai-health-assistant.jpg
│   └── appointments.jpg
│
└── README.md
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Backend server port (default: `5000`) |
| `NODE_ENV` | No | Application environment (`development` / `production`) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key used to sign JWT tokens |
| `CLIENT_URL` | Yes | Frontend origin for CORS configuration |
| `DEMO_USER_PASSWORD` | Optional | Dev demo seeder password — not for production |

---

## Security

- JWT authentication protects all authenticated routes.
- bcryptjs hashes all passwords before database storage.
- Role-based access control separates Patient, Doctor, and Admin permissions.
- Doctor accounts require administrator approval before appearing to patients.
- Rate limiting protects login, registration, and AI endpoints.
- Helmet middleware sets HTTP security headers on all responses.
- Environment variables keep all secrets out of source code.
- The `.env` file is excluded from Git via `.gitignore`.

---

## License & Disclaimer

This repository is published for **portfolio and educational purposes**.

No license is granted for redistribution, modification, or commercial use. All rights reserved by the author.

AI-generated health information and appointment predictions are for informational purposes only and are not a substitute for professional medical advice.

---

## Author
**LIVINGSAN**
[github.com/Livingsan](https://github.com/Livingsan)
