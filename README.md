# FleetFlow Enterprise

> **A centralized, rule-based digital hub for delivery fleet lifecycle, driver safety, and financial performance.**  
> Built for the **Odoo × Gujarat Vidyapith Hackathon 2026** — Pixel Perfect track.

---

## Table of Contents

1. [Overview](#overview)
2. [Target Users & Roles](#target-users--roles)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Database Schema](#database-schema)
6. [Business Rules (Backend Enforced)](#business-rules-backend-enforced)
7. [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
8. [API Reference](#api-reference)
9. [Core Pages](#core-pages)
10. [Quick Start](#quick-start)
11. [Environment Variables](#environment-variables)

---

## Overview

FleetFlow Enterprise is a full-stack fleet management system that digitizes every aspect of a delivery operation:

- **Vehicle Registry** — asset lifecycle from deployment to retirement
- **Trip Dispatcher** — cargo-aware dispatching with driver & vehicle validation
- **Maintenance Logs** — service tracking with automatic vehicle status transitions
- **Driver Safety** — license expiry monitoring, safety scores, duty status
- **Fuel & Expenses** — operational cost tracking per vehicle and per trip
- **Analytics** — fuel efficiency, cost breakdown, CSV/PDF export

---

## Target Users & Roles

| Role | Responsibilities |
|------|-----------------|
| **Fleet Manager** | Full vehicle CRUD, maintenance scheduling, driver management, trip oversight |
| **Dispatcher** | Create & dispatch trips, assign drivers, cargo load validation |
| **Safety Officer** | Driver compliance, license expiry alerts, suspend/reinstate drivers, safety scores |
| **Financial Analyst** | Fuel logs, expense tracking, operational cost reports, CSV/PDF export |

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.3 | UI framework |
| TypeScript | 5.8 | Type safety |
| Vite | 5.4 | Build tool & dev server |
| Tailwind CSS | 3.4 | Utility-first styling |
| Shadcn/UI + Radix UI | latest | Accessible component library |
| React Router DOM | 6.30 | Client-side routing |
| Recharts | 2.15 | Analytics charts |
| TanStack React Query | 5.83 | Server state management |
| React Hook Form + Zod | latest | Form validation |
| Lucide React | 0.462 | Icon set |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | Runtime |
| Express | 4.21 | HTTP server & routing |
| better-sqlite3 | 11.5 | SQLite3 database driver |
| bcryptjs | 2.4 | Password hashing |
| dotenv | 16.4 | Environment config |
| cors | 2.8 | Cross-origin resource sharing |
| nodemon | 3.1 | Dev auto-reload |

---

## Project Structure

```
pixel-perfect-main/
├── src/                          # Frontend (React + TypeScript)
│   ├── components/
│   │   ├── auth/
│   │   │   ├── ProtectedRoute.tsx    # JWT-based route guard
│   │   │   └── RoleGuard.tsx         # Role-based UI gating
│   │   ├── ui/                       # Shadcn UI components
│   │   └── ui-custom/
│   │       └── StatusPill.tsx        # Vehicle/driver status badge
│   ├── contexts/
│   │   ├── AuthContext.tsx           # Auth state, login/logout, JWT
│   │   └── FleetContext.tsx          # All fleet data + CRUD + polling
│   ├── lib/
│   │   └── role-permissions.ts       # Frontend RBAC helpers
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx             # Command Center KPIs
│   │   ├── VehicleRegistry.tsx
│   │   ├── TripDispatcher.tsx
│   │   ├── Maintenance.tsx
│   │   ├── Drivers.tsx
│   │   ├── Expenses.tsx
│   │   └── Analytics.tsx
│   └── types/
│       ├── auth.ts
│       └── fleet.ts
│
├── server/                       # Backend (Node.js + Express + SQLite)
│   ├── db/
│   │   ├── schema.sql                # Full DB schema (7 tables)
│   │   └── index.js                  # DB init + safe migrations
│   ├── services/
│   │   ├── workflowService.js        # Business logic & state machine
│   │   └── authService.js            # Login / signup / password hash
│   ├── controllers/
│   │   ├── fleetController.js        # Fleet endpoint handlers
│   │   └── authController.js         # Auth endpoint handlers
│   ├── routes/
│   │   ├── fleetRoutes.js            # Fleet API routes + RBAC middleware
│   │   └── authRoutes.js             # Auth API routes
│   ├── middleware/
│   │   ├── auth.js                   # Request authentication (X-User headers)
│   │   ├── rbac.js                   # RBAC enforcement middleware
│   │   └── rbacMap.js                # Permission matrix (all 4 roles)
│   ├── seed.js                       # Seed script for demo data
│   ├── index.js                      # Express app entry point
│   ├── .env.example                  # Environment variable template
│   └── database.sqlite               # SQLite database file (auto-created)
│
├── .env                          # Frontend environment variables
├── package.json                  # Frontend dependencies
├── vite.config.ts
└── README.md
```

---

## Database Schema

Seven tables managed in `server/db/schema.sql`:

```
users              — id, name, email, password (bcrypt), role
vehicles           — id, name, license_plate, model, type, capacity(kg), status, odometer, region
drivers            — id, name, email, phone, license_number, license_expiry, status, safety_score
trips              — id, vehicle_id, driver_id, origin, destination, cargo_weight, status,
                     odometer_at_start, odometer_at_end, estimated_fuel_cost,
                     created_at, dispatched_at, completed_at
maintenance_logs   — id, vehicle_id, type, cost, date, notes, completed_at
fuel_logs          — id, vehicle_id, liters, cost, date, odometer_reading
expenses           — id, trip_id, driver_id, vehicle_id, distance, fuel_expense, misc_expense, status
```

**Vehicle statuses:** `Available` → `On Trip` → `Available` | `In Shop` → `Available` | `Retired`  
**Trip statuses:** `Draft` → `Dispatched` → `Completed` | `Cancelled`  
**Driver statuses:** `On Duty` | `Off Duty` | `Suspended`

---

## Business Rules (Backend Enforced)

All rules are enforced in `server/services/workflowService.js` — clients cannot bypass them:

### 1. Trip Creation
- Cargo weight **must not exceed** vehicle `capacity` (max load in kg)
- Driver must be **`On Duty`** and have a **non-expired license**
- Vehicle must be **`Available`** (not On Trip, In Shop, or Retired)

### 2. Trip Dispatch (`Draft → Dispatched`)
- Vehicle status auto-transitions to **`On Trip`**
- Trip `dispatched_at` timestamp is recorded

### 3. Trip Completion (`Dispatched → Completed`)
- End odometer must be **≥ start odometer**
- Vehicle status auto-transitions to **`Available`**
- Vehicle `odometer` is updated in the vehicle registry

### 4. Maintenance Logging
- Adding a maintenance log **sets vehicle to `In Shop`** (only if currently `Available` — won't interrupt an active trip)
- Vehicle is removed from dispatcher's available pool

### 5. Maintenance Completion
- Completing a maintenance log **restores vehicle to `Available`** (only if currently `In Shop`)
- `completed_at` timestamp is recorded on the log
- Vehicle status syncs immediately to the Vehicle Registry

---

## Role-Based Access Control (RBAC)

Enforced in both backend middleware (`rbacMap.js`) and frontend UI components (`RoleGuard`, `ProtectedRoute`):

| Resource | Fleet Manager | Dispatcher | Safety Officer | Financial Analyst |
|----------|:---:|:---:|:---:|:---:|
| Vehicles | CRUD | Read | Read | Read |
| Drivers | CRU | Read | CRU | Read |
| Trips | R + Update | CRUD | Read | Read |
| Maintenance | CRU | Read | Read | Read |
| Fuel Logs | Read | — | Read | CR |
| Expenses | Read | — | Read | CRUD |
| Reports / Analytics | Read | — | Read | Read |

**C** = Create · **R** = Read · **U** = Update · **D** = Delete · **—** = No access

---

## API Reference

Base URL: `http://localhost:5000/api`

All fleet endpoints require `X-User-Id` and `X-User-Role` headers (set automatically after login).

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/signup` | Register new user (name, email, password, role) |
| POST | `/login` | Login → returns user object with id and role |

### Vehicles
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/vehicles` | All roles |
| POST | `/vehicles` | Fleet Manager |
| PATCH | `/vehicles/:id` | Fleet Manager |
| DELETE | `/vehicles/:id` | Fleet Manager |

### Drivers
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/drivers` | All roles |
| POST | `/drivers` | Fleet Manager, Safety Officer |
| PATCH | `/drivers/:id` | Fleet Manager, Safety Officer |
| DELETE | `/drivers/:id` | Fleet Manager |

### Trips
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/trips` | List all trips |
| POST | `/trips` | Create trip (validates cargo + driver + vehicle) |
| PATCH | `/trips/:id` | Update trip fields |
| PATCH | `/trips/:id/dispatch` | Dispatch trip (Draft → Dispatched) |
| PATCH | `/trips/:id/complete` | Complete trip (requires `endOdometer`) |
| DELETE | `/trips/:id` | Delete trip |

### Maintenance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/maintenance` | List all maintenance logs (includes `completedAt`) |
| POST | `/maintenance` | Add log → vehicle auto-set to `In Shop` |
| PATCH | `/maintenance/:id/complete` | Complete → vehicle restored to `Available` |

### Fuel & Expenses
| Method | Endpoint |
|--------|----------|
| GET/POST | `/fuel` |
| GET/POST | `/expenses` |
| PATCH/DELETE | `/expenses/:id` |

### Health Check
```
GET /health → { status: "ok", time: "..." }
```

---

## Core Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | Email/password auth, role selection |
| Command Center | `/` | KPI dashboard: active fleet, maintenance alerts, utilization, pending cargo |
| Vehicle Registry | `/vehicles` | Full vehicle CRUD with status, type, capacity, odometer, region |
| Trip Dispatcher | `/trips` | Create & dispatch trips, cargo validation, lifecycle management |
| Maintenance & Service | `/maintenance` | Log service, track In Progress / Done, vehicle status sync |
| Expenses & Fuel | `/expenses` | Fuel logs and expense reports per trip/vehicle |
| Driver Safety | `/drivers` | Driver profiles, license expiry alerts, safety scores, duty status |
| Analytics & Reports | `/analytics` | Fuel efficiency, cost metrics, CSV/PDF export |

---

## Quick Start

### Prerequisites
- **Node.js** v18+ and **npm**
- Git

### 1. Clone & Install

```bash
git clone https://github.com/milan-sde/Odoo-x-Gujarat-Vidyapith-Hackathon-26.git
cd Odoo-x-Gujarat-Vidyapith-Hackathon-26
```

### 2. Start the Backend

```bash
cd server
cp .env.example .env      # configure PORT, DB_PATH, JWT_SECRET if needed
npm install
npm start                  # production
# or
npm run dev                # development (auto-reload with nodemon)
```

API will be available at `http://localhost:5000`.  
The SQLite database is auto-created at `server/database.sqlite` on first run.

### 3. (Optional) Seed Demo Data

```bash
cd server
node seed.js
```

This populates sample vehicles, drivers, trips, maintenance logs, and expenses.

### 4. Start the Frontend

```bash
# from project root
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### 5. Sign Up & Log In

Navigate to `http://localhost:5173/login`, click **Sign Up**, and create an account.  
Select a role during signup to experience the correct RBAC-scoped view.

---

## Environment Variables

### Frontend (`.env` in project root)

```env
VITE_API_URL=http://localhost:5000
```

### Backend (`server/.env`)

```env
PORT=5000
DB_PATH=./database.sqlite       # relative to server/
JWT_SECRET=your_secret_here     # optional, used for future JWT signing
```

See `server/.env.example` for the full template.

---

## Development Scripts

### Frontend
```bash
npm run dev        # Start dev server (Vite HMR)
npm run build      # Production build
npm run preview    # Preview production build locally
npm run lint       # ESLint check
npm run test       # Run tests (Vitest)
```

### Backend
```bash
npm start          # node index.js
npm run dev        # nodemon index.js (auto-reload)
node seed.js       # Seed demo data
```

---

*Built with ❤️ for Odoo × Gujarat Vidyapith Hackathon 2026*
