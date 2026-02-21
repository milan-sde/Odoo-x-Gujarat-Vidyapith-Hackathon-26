# FleetFlow Enterprise — Pixel Perfect

A centralized, rule-based digital hub for delivery fleet lifecycle, driver safety, and financial performance. Built with **React (Vite)** frontend and **Node + SQLite 3** backend.

## Target Users

- **Fleet Managers:** Vehicle health, asset lifecycle, scheduling
- **Dispatchers:** Create trips, assign drivers, validate cargo loads
- **Safety Officers:** Driver compliance, license expirations, safety scores
- **Financial Analysts:** Fuel spend, maintenance ROI, operational costs

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind, Shadcn UI, React Query
- **Backend:** Node.js, Express
- **Database:** SQLite 3 (via `better-sqlite3`)

## SQLite 3 Integration

The backend uses **SQLite 3** as the relational database:

- **Schema:** `server/db/schema.sql` — users, vehicles, drivers, trips, maintenance_logs, fuel_logs, expenses
- **Init:** Database is created and migrated on server startup (`server/db/index.js`)
- **Business logic:** `server/services/workflowService.js` — cargo vs capacity validation, license expiry checks, vehicle status transitions (e.g. "In Shop" when maintenance is logged)

### Core rules (enforced in backend)

1. **Trip creation:** Cargo weight must not exceed vehicle max capacity; driver must be On Duty and license not expired; vehicle must be Available.
2. **Maintenance:** Adding a maintenance log sets the vehicle status to **In Shop** (removed from dispatcher pool until status is set back to Available).
3. **Trip lifecycle:** Draft → Dispatched (vehicle/driver On Trip) → Completed (vehicle odometer updated, status back to Available).

## Quick Start

### 1. Backend (API + SQLite)

```bash
cd server
cp .env.example .env   # optional: set PORT, DB_PATH, JWT_SECRET
npm install
npm run dev
```

API runs at `http://localhost:5000`. Database file is created at `server/database.sqlite` (or `DB_PATH` from `.env`).

### 2. Frontend

```bash
# from project root
npm install
```

Create `.env` in project root:

**Option A — Local backend (SQLite)**  
```env
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev
```

App runs at `http://localhost:5173`.

### 3. First user

- **Local:** Sign up on the Login page (stored in SQLite `users` table).
- **Supabase:** Sign up on the Login page (Supabase Auth + `profiles` table for name/role).

## Core Pages

| Page | Purpose |
|------|--------|
| Login | Email/password auth, RBAC (Fleet Manager, Dispatcher, Safety Officer, Financial Analyst) |
| Command Center (Dashboard) | KPIs: Active Fleet, Maintenance Alerts, Utilization, Pending Cargo; filters by type/status |
| Vehicle Registry | CRUD for vehicles (name, plate, type, max load, odometer, Out of Service toggle) |
| Trip Dispatcher | Create trip (vehicle + driver), cargo ≤ capacity validation, lifecycle: Draft → Dispatched → Completed/Cancelled |
| Maintenance & Service Logs | Log service; vehicle auto-set to "In Shop" |
| Expenses & Fuel Logging | Fuel/maintenance per vehicle; total operational cost per vehicle |
| Driver Performance & Safety | License expiry, trip completion, safety score, On Duty / Off Duty / Suspended |
| Analytics & Reports | Fuel efficiency (km/L), cost metrics, CSV/PDF export |

## API (with SQLite)

All under `/api`, JWT required unless signup/login:

- **Auth:** `POST /api/signup`, `POST /api/login`
- **Vehicles:** GET/POST `/api/vehicles`, PATCH/DELETE `/api/vehicles/:id`
- **Drivers:** GET/POST `/api/drivers`, PATCH/DELETE `/api/drivers/:id`
- **Trips:** GET/POST `/api/trips`, PATCH `/api/trips/:id`, PATCH `/api/trips/:id/dispatch`, PATCH `/api/trips/:id/complete`, DELETE `/api/trips/:id`
- **Maintenance:** GET/POST `/api/maintenance`
- **Fuel:** GET/POST `/api/fuel`
- **Expenses:** GET/POST `/api/expenses`

RBAC is enforced per route (see `server/middleware/rbacMap.js`).

## Using Supabase

You can run the app entirely on **Supabase** (Auth + Postgres), without the Node server.

1. Create a project at [supabase.com](https://supabase.com) and get your project URL and anon key from **Settings → API**.
2. In the Supabase **SQL Editor**, run the migration:  
   Copy the contents of `supabase/migrations/20250221000000_initial.sql` and run it. This creates `profiles`, `vehicles`, `drivers`, `trips`, `maintenance_logs`, `fuel_logs`, `expenses`, RLS policies, and a trigger that sets vehicle status to **In Shop** when a maintenance log is added.
3. In your app root `.env`, set:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
4. Run `npm install` and `npm run dev`. Sign up and sign in use Supabase Auth; fleet data is read/written via the Supabase client. RBAC is still applied in the UI (role comes from the `profiles` table).

---

### Coming soon

Extra features and polish as we go.
