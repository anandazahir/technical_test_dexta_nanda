# WFH Attendance System

A full-stack **Work From Home (WFH) Attendance** management application built with **NestJS** (backend) and **Next.js** (frontend). The system allows employees to record their daily attendance with photo proof, while administrators can manage employees and monitor all attendance records.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [ERD (Entity Relationship Diagram)](#erd-entity-relationship-diagram)
- [API Endpoints](#api-endpoints)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [User Roles & Permissions](#user-roles--permissions)
- [How to Use](#how-to-use)
- [Project Structure](#project-structure)

---

## Tech Stack

### Backend

| Technology          | Purpose                        |
| ------------------- | ------------------------------ |
| **NestJS 11**       | Backend framework              |
| **TypeORM**         | ORM for database management    |
| **MySQL 8.0**       | Relational database            |
| **Passport + JWT**  | Authentication & authorization |
| **Multer**          | File upload handling (photo)   |
| **bcrypt**          | Password hashing               |
| **class-validator** | DTO validation                 |
| **Docker Compose**  | Database containerization      |

### Frontend

| Technology          | Purpose                           |
| ------------------- | --------------------------------- |
| **Next.js 16**      | React framework (App Router)      |
| **React 19**        | UI library                        |
| **TypeScript**      | Type safety                       |
| **Tailwind CSS 4**  | Utility-first CSS                 |
| **Shadcn/UI**       | Pre-built UI components           |
| **Zustand**         | State management                  |
| **Axios**           | HTTP client                       |
| **React Hook Form** | Form management                   |
| **Zod**             | Schema validation                 |
| **Sonner**          | Toast notifications               |
| **js-cookie**       | Cookie management for auth tokens |

---

## Architecture Overview

```
┌──────────────────┐       HTTP        ┌──────────────────┐       SQL        ┌──────────────────┐
│                  │   ◄──────────►    │                  │   ◄──────────►   │                  │
│    Frontend      │    REST API       │    Backend       │    TypeORM       │    MySQL 8.0     │
│    (Next.js)     │   port: 3000      │    (NestJS)      │   port: 5000     │    port: 3306    │
│                  │                   │                  │                  │                  │
└──────────────────┘                   └──────────────────┘                  └──────────────────┘
        │                                       │
        │                                       │
   ┌────┴─────┐                          ┌──────┴──────┐
   │ Cookies  │                          │  /uploads   │
   │ (token,  │                          │  (photos)   │
   │  role)   │                          │             │
   └──────────┘                          └─────────────┘
```

**Authentication Flow:**

1. User logs in with email & password
2. Backend verifies credentials and returns a JWT `access_token` + `role`
3. Frontend stores `token` and `role` in **browser cookies**
4. Next.js **middleware** reads cookies to protect routes server-side
5. All subsequent API requests include the JWT in the `Authorization: Bearer` header

---

## ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    KARYAWAN {
        int id PK "Auto Increment"
        varchar(100) name UK "Unique"
        varchar(150) email UK "Unique"
        varchar password "Hashed with bcrypt"
        enum role "admin | karyawan"
        datetime createdAt "Auto Generated"
        datetime updatedAt "Auto Generated"
    }

    ABSENSI {
        int id PK "Auto Increment"
        datetime datetime "Default: CURRENT_TIMESTAMP"
        varchar(255) url "Photo file path"
        text deskripsi "Attendance description"
        int karyawan_id FK "References karyawan.id"
        datetime createdAt "Auto Generated"
    }

    KARYAWAN ||--o{ ABSENSI : "has many"
```

### Relationships

- **Karyawan (1) → Absensi (Many)**: One employee can have multiple attendance records.
- **Cascade Delete**: When an employee is deleted, all their attendance records are automatically deleted (`onDelete: CASCADE`).

---

## API Endpoints

### Authentication

| Method | Endpoint          | Auth | Description              |
| ------ | ----------------- | ---- | ------------------------ |
| POST   | `/login`          | ❌   | Login and get JWT token  |
| GET    | `/profile`        | ✅   | Get current user profile |
| POST   | `/reset-password` | ✅   | Reset user password      |

### Karyawan (Employees) — Admin Only

| Method | Endpoint        | Auth | Role  | Description                                |
| ------ | --------------- | ---- | ----- | ------------------------------------------ |
| GET    | `/karyawan`     | ✅   | Admin | List all employees (paginated, searchable) |
| GET    | `/karyawan/:id` | ✅   | Admin | Get employee by ID                         |
| POST   | `/karyawan`     | ✅   | Admin | Create new employee                        |
| PUT    | `/karyawan/:id` | ✅   | Admin | Update employee                            |
| DELETE | `/karyawan/:id` | ✅   | Admin | Delete employee                            |

### Absensi (Attendance)

| Method | Endpoint       | Auth | Description                                 |
| ------ | -------------- | ---- | ------------------------------------------- |
| GET    | `/absensi`     | ✅   | List attendance (admin: all, karyawan: own) |
| GET    | `/absensi/:id` | ✅   | Get attendance detail                       |
| POST   | `/absensi`     | ✅   | Create attendance (with photo upload)       |

### API Response Format

All API responses follow a standardized wrapper format:

```json
// Success (List)
{
  "meta": { "message": "success" },
  "response": [...],
  "current_page": 1,
  "total_page": 5,
  "total_current_data": 10,
  "total_data": 50
}

// Success (Single)
{
  "meta": { "message": "success" },
  "response": { ... }
}
```

---

## Features

### For Admin

- 📊 **Dashboard** — Overview of personal attendance records with statistics
- 👥 **Employee Management** — Full CRUD (Create, Read, Update, Delete) for employees
- 🔍 **Employee Search** — Search employees by name with debounced input
- 📋 **Attendance Monitoring** — View all attendance records across the organization
- 📸 **Photo Verification** — Click on attendance photos to view full-size originals

### For Karyawan (Employee)

- 📊 **Dashboard** — View personal attendance summary and records
- ✅ **Submit Attendance** — Record daily attendance with photo proof and description
- 📷 **Photo Upload** — Drag & drop or click to upload attendance photos (JPG/PNG, max 5MB)
- 🔒 **Change Password** — Reset password from the profile page

### General

- 🔐 **JWT Authentication** — Secure token-based authentication
- 🍪 **Cookie-based Session** — Server-side route protection via Next.js middleware
- 🌙 **Dark Mode** — Full dark/light theme support
- 🔔 **Toast Notifications** — Real-time feedback for all user actions (success/error)
- 📱 **Responsive Layout** — Works on desktop and tablet screens
- 🛡️ **Role-based Access Control** — Admin-only routes are protected both client-side and server-side
- 🌱 **Admin Seeder** — Automatically creates a default admin user on first boot

---

## Prerequisites

- **Node.js** v18+
- **Docker** & **Docker Compose** (for MySQL database)
- **npm** or **pnpm** package manager

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd technical_test_dexta_nanda
```

### 2. Start the Database

```bash
docker-compose up -d
```

This will start:

- **MySQL 8.0** on port `3306`
- **phpMyAdmin** on port `8080` (accessible at `http://localhost:8080`)

### 3. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local   # Then edit with your DB credentials (see below)

# Start development server
npm run start:dev
```

The backend will run on **http://localhost:5000**.

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create environment file (if not exists)
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local

# Start development server
npm run dev
```

The frontend will run on **http://localhost:3000**.

---

## User Roles & Permissions

| Feature             | Admin | Karyawan |
| ------------------- | ----- | -------- |
| View Dashboard      | ✅    | ✅       |
| Submit Attendance   | ✅    | ✅       |
| View Own Attendance | ✅    | ✅       |
| View All Attendance | ✅    | ❌       |
| Manage Employees    | ✅    | ❌       |
| Change Own Password | ✅    | ✅       |
| Access `/karyawan`  | ✅    | ❌       |
| Access `/absensi`   | ✅    | ❌       |

---

## How to Use

### 1. Login

Navigate to `http://localhost:3000`. You'll be redirected to the login page.

- Use the seeded admin credentials (from your `.env.local`) for first login.
- After login, you'll be redirected to the Dashboard.

### 2. Dashboard

- Displays a welcome message with your name.
- Shows total attendance count along with your recent attendance records.

### 3. Employee Management (Admin Only)

Navigate to **Karyawan** from the sidebar.

- **Create Employee**: Click "Create Employee" button, fill in name, email, password, and role.
- **Search Employee**: Type in the search bar to filter by name (with debounce).
- **Edit Employee**: Click on a row to open the detail modal, then modify and click "Update".
- **Delete Employee**: In the detail modal, click "Delete" and confirm.

### 4. Attendance

- **Submit Attendance**: Click "Create Attendance" on the Dashboard page. Upload a photo (drag & drop or click), add a description, then submit.
- **View Attendance Detail**: Click on any attendance row to view full details including the photo attachment.
- **View Photo**: Click the photo in the detail modal to open the original image in a new tab.

### 5. Profile & Password Reset

Navigate to **Profile** from the dropdown menu in the top-right navbar.

- View your current name, email, and role.
- Change your password by entering old password, new password, and confirmation.
- After resetting, you'll be logged out and redirected to login.

---

## Project Structure

```
technical_test_dexta_nanda/
├── docker-compose.yaml          # MySQL + phpMyAdmin containers
├── README.md
│
├── backend/                     # NestJS Backend
│   ├── src/
│   │   ├── main.ts              # App entry point (port 5000)
│   │   ├── app.module.ts        # Root module (TypeORM, ServeStatic)
│   │   ├── auth/                # Authentication module
│   │   │   ├── auth.controller.ts   # /login, /profile, /reset-password
│   │   │   ├── auth.service.ts      # JWT signing, password verification
│   │   │   ├── jwt.strategy.ts      # Passport JWT strategy
│   │   │   ├── guards/             # JwtAuthGuard
│   │   │   └── dto/                # LoginDto, ResetPasswordDto
│   │   ├── karyawan/            # Employee module
│   │   │   ├── karyawan.controller.ts  # CRUD endpoints
│   │   │   ├── karyawan.service.ts     # Business logic + admin seeder
│   │   │   ├── entities/           # Karyawan entity (TypeORM)
│   │   │   └── dto/                # Create/Update/Filter DTOs
│   │   ├── absensi/             # Attendance module
│   │   │   ├── absensi.controller.ts   # CRUD + file upload
│   │   │   ├── absensi.service.ts      # Business logic
│   │   │   ├── entities/           # Absensi entity (TypeORM)
│   │   │   └── dto/                # Create/Filter DTOs
│   │   └── utils/               # Response wrapper utilities
│   └── uploads/                 # Uploaded attendance photos (served statically)
│
├── frontend/                    # Next.js Frontend
│   ├── app/                     # App Router pages
│   │   ├── login/page.tsx       # Login page
│   │   ├── dashboard/page.tsx   # Dashboard page
│   │   ├── karyawan/page.tsx    # Employee management page
│   │   ├── absensi/page.tsx     # Attendance list page
│   │   ├── profile/page.tsx     # Profile & password reset page
│   │   ├── dashboard-layout.tsx # Shared layout (Sidebar + Navbar)
│   │   ├── layout.tsx           # Root layout (ThemeProvider, Toaster)
│   │   └── globals.css          # Global styles & design tokens
│   ├── components/              # Reusable UI components
│   │   ├── Sidebar.tsx          # Navigation sidebar (role-based menu)
│   │   ├── Navbar.tsx           # Top navigation bar with profile menu
│   │   ├── AttendanceTable.tsx  # Attendance data table with pagination
│   │   ├── EmployeeTable.tsx    # Employee data table with search
│   │   ├── CreateAttendanceModal.tsx  # Modal for creating attendance
│   │   ├── CreateEmployeeModal.tsx    # Modal for creating employees
│   │   ├── AttendanceDetailModal.tsx  # Modal for viewing attendance detail
│   │   ├── EmployeeDetailModal.tsx    # Modal for editing/deleting employees
│   │   └── ui/                  # Shadcn/UI base components
│   ├── lib/
│   │   ├── stores/              # Zustand state stores
│   │   │   ├── authStore.ts     # Auth state (login, logout, profile, resetPassword)
│   │   │   ├── attendanceStore.ts # Attendance CRUD state
│   │   │   └── employeeStore.ts # Employee CRUD state
│   │   ├── validations/         # Zod schemas (login, attendance, employee)
│   │   ├── axios.ts             # Axios instance with interceptors
│   │   └── utils.ts             # Utility functions (cn)
│   ├── types/                   # TypeScript type definitions
│   │   └── index.ts             # Shared interfaces & types
│   └── middleware.ts            # Next.js middleware (route protection)
```

---

## License

This project is built as a technical assessment.

## Overview

![image description](/image.png)
