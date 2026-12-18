# MediCare - Doctor Appointment Booking System

Full-stack medical appointment management system built with **Django REST Framework**, **MySQL / SQLite**, and **React (Vite)**.

---

## 🚀 Features

- **Role-Based Access Control (RBAC)**:
  - **Patient**: Find doctors, view real-time available slots, book appointments, cancel visits, manage medical profile.
  - **Doctor**: View upcoming and pending appointments, accept/reject bookings, mark completed with prescription/notes, manage weekly consultation schedule.
  - **Admin**: Full administrative dashboard with user overview, doctor credentials, and appointment controls.
- **Dynamic Slot Generation**:
  - Automatically calculates 30-minute booking slots based on doctor's weekly consultation hours.
  - Real-time conflict prevention: prevents overlapping active bookings on the same doctor/date/time.
- **JWT Authentication**:
  - Secure JSON Web Tokens with access & refresh token rotation and blacklist logout.
- **Modern Responsive UI**:
  - Clean healthcare-themed design, interactive calendar, slot pills, status badges, and 1-click demo logins.

---

## 🔑 Demo Credentials

| Role | Username | Password | Email |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `Admin@123` | `admin@medicare.com` |
| **Doctor** | `dr_sarah` | `Doctor@123` | `sarah.jenkins@medicare.com` |
| **Patient** | `john_doe` | `Patient@123` | `john.doe@example.com` |

---

## 🛠️ How to Run the Project

### 1. Backend (Django)

In a terminal, navigate to the backend folder:
```powershell
cd backend
.venv\Scripts\activate
cd doctorAppointment
python manage.py runserver
```
Backend API will be running at `http://127.0.0.1:8000/`.

> **Note on MySQL**: The system works out-of-the-box with SQLite. To connect to your MySQL database, copy `.env.example` to `.env` in `backend/doctorAppointment/` and set your `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.

### 2. Frontend (React + Vite)

In another terminal, navigate to the frontend folder:
```powershell
cd frontend\DoctorAppointment
npm run dev
```
Frontend will be running at `http://localhost:5173/`.

---

## 📡 Key API Endpoints

- **Auth**:
  - `POST /api/accounts/register/` - Register as Patient or Doctor
  - `POST /api/accounts/login/` - JWT Login (Username or Email)
  - `POST /api/accounts/token/refresh/` - Refresh Access Token
  - `GET /api/accounts/me/` - Current user profile
  - `POST /api/accounts/logout/` - Invalidate refresh token
- **Doctors**:
  - `GET /api/doctors/` - Search & filter doctors
  - `GET /api/doctors/<id>/` - Doctor profile details
  - `GET /api/doctors/<id>/slots/?date=YYYY-MM-DD` - Available 30-min time slots
  - `GET / POST /api/doctors/availability/` - Doctor weekly hours
- **Appointments**:
  - `GET /api/appointments/` - List user-specific appointments
  - `POST /api/appointments/` - Book appointment
  - `PATCH /api/appointments/<id>/status/` - Cancel, Accept, Reject, Complete
