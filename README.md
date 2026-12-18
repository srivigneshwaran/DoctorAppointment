# MediCare — Doctor Appointment Booking System

A full-stack medical appointment booking and clinic management platform built with **React (Vite)**, **Django**, **Django REST Framework (JWT)**, and **MySQL / SQLite**.

---

## Features

- **Role-Based Access Control (RBAC)**
  - **Patient**: Register, log in, search/filter doctors by specialization, view real-time available slots, book or cancel appointments, and update personal/medical profile details.
  - **Doctor**: Register with credentials, manage weekly consultation hours and slot durations, accept/reject booking requests, and mark appointments completed with clinical notes/prescriptions.
  - **Admin**: Access the administration dashboard with platform metrics, user directory, doctor directory, and appointment status overrides.
- **Dynamic Slot Generation & Conflict Prevention**
  - Computes bookable consultation time slots from each doctor's active weekly `Availability` schedule (`GET /api/doctors/<id>/slots/?date=YYYY-MM-DD`).
  - Prevents past-time bookings and enforces a database-level unique constraint (`unique_active_doctor_appointment_slot`) against duplicate active bookings.
- **JWT Authentication**
  - Login with either username or email (`djangorestframework-simplejwt`), automatic Axios access-token refresh on `401`, and refresh-token blacklisting on logout.
- **MediCare Rose-Pink UI**
  - Responsive healthcare-themed interface featuring a rose-pink color palette, subtle stethoscope/heartbeat/medical-cross background motifs, an animated ECG pulse hero section, custom MediCare tab title & SVG favicon, and 1-click demo logins.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, React Router 7, Axios, Lucide React
- **Backend**: Python 3.12, Django 6, Django REST Framework, Simple JWT, `django-cors-headers`, Pillow
- **Database**: SQLite (default out-of-the-box) or MySQL via `PyMySQL`

---

## Project Structure

```text
DoctorAppointment/
├── backend/
│   ├── .venv/
│   └── doctorAppointment/
│       ├── accounts/          # Custom User model, JWT auth, permissions, seed_data command
│       ├── doctors/           # Specialization, DoctorProfile, Availability, slot computation
│       ├── patients/          # PatientProfile endpoints
│       ├── appointments/      # Booking, status workflow, conflict prevention
│       ├── doctorAppointment/ # Project settings & root URLs
│       ├── .env.example       # Sample MySQL & Django environment variables
│       └── manage.py
├── frontend/
│   └── DoctorAppointment/
│       ├── public/favicon.svg # MediCare rose-pink heartbeat favicon
│       ├── index.html         # MediCare tab title
│       └── src/
│           ├── api/           # Axios instance with JWT interceptors
│           ├── components/    # Navbar, Footer, ProtectedRoute, MedicalBackground
│           ├── context/       # AuthContext (login, register, logout, refreshUser)
│           └── pages/         # Home, Login, Register, Doctors, DoctorDetail, Dashboards, Profile
└── README.md
```

---

## Demo Credentials (Pre-Seeded)

Run `seed_data` (included below) to populate specializations and demo accounts:

| Role | Username | Password | Email |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `Admin@123` | `admin@medicare.com` |
| **Doctor** | `dr_sarah` | `Doctor@123` | `sarah.jenkins@medicare.com` |
| **Patient** | `john_doe` | `Patient@123` | `john.doe@example.com` |

Additional seeded doctors (`Doctor@123`): `dr_raj` (Dermatology), `dr_emily` (Pediatrics), and `dr_marcus` (General Medicine).

---

## Setup & Running Locally

### 1. Backend (Django)

From the repository root:

```powershell
cd backend\doctorAppointment
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py seed_data
..\.venv\Scripts\python.exe manage.py runserver
```

- Backend API runs at `http://127.0.0.1:8000/`
- Django Admin runs at `http://127.0.0.1:8000/admin/`

> **Using MySQL instead of SQLite**: Copy `backend/doctorAppointment/.env.example` to `.env` (or export environment variables `DB_ENGINE=mysql`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`), then run `migrate` and `seed_data`.

### 2. Frontend (React + Vite)

In a separate terminal from the repository root:

```powershell
cd frontend\DoctorAppointment
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173/`

*(Note: On Windows PowerShell with restricted script execution policies, run `cmd /c "npm run dev"` or `npm.cmd run dev`.)*

---

## API Endpoints

### Accounts (`/api/accounts/`)
- `POST /api/accounts/register/` — Register a Patient or Doctor account
- `POST /api/accounts/login/` — Obtain JWT access & refresh tokens (username or email)
- `POST /api/accounts/token/refresh/` — Refresh access token
- `GET /api/accounts/me/` — Retrieve authenticated user & role profile
- `POST /api/accounts/logout/` — Blacklist refresh token
- `GET /api/accounts/users/` — List all users (Admin only)

### Doctors & Availability (`/api/doctors/`)
- `GET /api/doctors/` — List/search/filter approved doctors (`?search=...&specialization=...`)
- `GET /api/doctors/<id>/` — Retrieve a doctor's profile and weekly schedule
- `GET /api/doctors/<doctor_id>/slots/?date=YYYY-MM-DD` — Fetch available & booked slots for a date
- `GET / PUT /api/doctors/profile/me/` — View or update authenticated doctor profile
- `GET / POST /api/doctors/availability/` — View or create weekly availability (Doctor only)
- `DELETE /api/doctors/availability/<id>/` — Remove an availability window (Doctor only)
- `GET / POST /api/doctors/specializations/` — List specializations (public) or create one (Admin only)

### Patients (`/api/patients/`)
- `GET / PUT /api/patients/profile/me/` — View or update authenticated patient profile
- `GET /api/patients/<id>/` — View patient profile (Doctor or Admin only)

### Appointments (`/api/appointments/`)
- `GET /api/appointments/` — List appointments scoped by user role (`?status=...&date=...`)
- `POST /api/appointments/` — Book an appointment (Patient / Admin)
- `GET /api/appointments/<id>/` — View appointment details
- `PATCH /api/appointments/<id>/status/` — Update status (`CANCELLED` by Patient; `CONFIRMED`, `REJECTED`, `COMPLETED`, `CANCELLED` + `doctor_notes` by Doctor/Admin)

---

## Testing & Production Build

### Backend Tests
```powershell
backend\.venv\Scripts\python.exe backend\doctorAppointment\manage.py test accounts doctors appointments
```

### Frontend Production Build
```powershell
cd frontend\DoctorAppointment
npm run build
```
