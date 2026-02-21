-- FleetFlow Enterprise Schema
-- SQLite3 Implementation

-- 1. Users Table (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'))
);

-- 2. Vehicles Table (name/type for Registry, capacity = maxLoad kg)
CREATE TABLE IF NOT EXISTS vehicles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    license_plate TEXT UNIQUE NOT NULL,
    model TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'Truck' CHECK(type IN ('Truck', 'Van', 'Bike')),
    capacity INTEGER NOT NULL CHECK(capacity > 0), -- kg (exposed as maxLoad in API)
    status TEXT DEFAULT 'Available' CHECK(status IN ('Available', 'On Trip', 'In Shop', 'Retired')),
    odometer INTEGER DEFAULT 0 CHECK(odometer >= 0), -- km
    region TEXT
);

-- 3. Drivers Table (phone for contact, tripsCompleted/totalTrips computed from trips)
CREATE TABLE IF NOT EXISTS drivers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    license_number TEXT UNIQUE NOT NULL,
    license_expiry DATE NOT NULL,
    status TEXT DEFAULT 'On Duty' CHECK(status IN ('On Duty', 'Off Duty', 'Suspended')),
    safety_score INTEGER DEFAULT 100 CHECK(safety_score BETWEEN 0 AND 100)
);

-- 4. Trips Table
CREATE TABLE IF NOT EXISTS trips (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    driver_id TEXT NOT NULL,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    cargo_weight INTEGER NOT NULL CHECK(cargo_weight > 0),
    status TEXT DEFAULT 'Draft' CHECK(status IN ('Draft', 'Dispatched', 'Completed', 'Cancelled')),
    odometer_at_start INTEGER,
    odometer_at_end INTEGER,
    estimated_fuel_cost REAL DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    dispatched_at TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE
);

-- 5. Maintenance Logs
CREATE TABLE IF NOT EXISTS maintenance_logs (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    type TEXT NOT NULL,
    cost REAL NOT NULL CHECK(cost >= 0),
    date DATE NOT NULL,
    notes TEXT,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- 6. Fuel Logs
CREATE TABLE IF NOT EXISTS fuel_logs (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    liters REAL NOT NULL CHECK(liters > 0),
    cost REAL NOT NULL CHECK(cost >= 0),
    date DATE NOT NULL,
    odometer_reading INTEGER NOT NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- 7. Expenses
CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    trip_id TEXT NOT NULL,
    driver_id TEXT NOT NULL,
    vehicle_id TEXT NOT NULL,
    distance REAL NOT NULL DEFAULT 0,
    fuel_expense REAL NOT NULL DEFAULT 0,
    misc_expense REAL NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Approved', 'Done')),
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- --- INDEXES FOR PERFORMANCE ---
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles(license_plate);
CREATE INDEX IF NOT EXISTS idx_trips_vehicle_status ON trips(vehicle_id, status);
CREATE INDEX IF NOT EXISTS idx_trips_driver ON trips(driver_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_vehicle ON maintenance_logs(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_fuel_vehicle ON fuel_logs(vehicle_id);

