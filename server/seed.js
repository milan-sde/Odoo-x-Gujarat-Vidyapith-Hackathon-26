import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'database.sqlite');
const db = new Database(DB_PATH);
db.pragma('foreign_keys = OFF');
db.pragma('journal_mode = WAL');

console.log('🌱 Seeding database...\n');

// ── Clear existing data (order matters for FK) ──────────────────────────────
db.exec(`
  DELETE FROM expenses;
  DELETE FROM fuel_logs;
  DELETE FROM maintenance_logs;
  DELETE FROM trips;
  DELETE FROM drivers;
  DELETE FROM vehicles;
  DELETE FROM users;
`);

// ── Users (one per role + a fleet manager admin) ────────────────────────────
const users = [
    { id: 'u1', name: 'Arjun Mehta', email: 'arjun@fleet.com', role: 'Fleet Manager' },
    { id: 'u2', name: 'Priya Sharma', email: 'priya@fleet.com', role: 'Dispatcher' },
    { id: 'u3', name: 'Rahul Verma', email: 'rahul@fleet.com', role: 'Safety Officer' },
    { id: 'u4', name: 'Sneha Patel', email: 'sneha@fleet.com', role: 'Financial Analyst' },
];

const insertUser = db.prepare(
    'INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)'
);
const password = await bcrypt.hash('password123', 10);
for (const u of users) {
    insertUser.run(u.id, u.email, password, u.name, u.role);
}
console.log(`✅ ${users.length} users inserted (password: password123)`);

// ── Vehicles ────────────────────────────────────────────────────────────────
const vehicles = [
    { id: 'v1', name: 'Himalayan Hauler', plate: 'GJ01AB1234', model: 'Tata Prima 4028.S', type: 'Truck', capacity: 28000, status: 'Available', odometer: 142300, region: 'Gujarat' },
    { id: 'v2', name: 'Desert Runner', plate: 'GJ05CD5678', model: 'Ashok Leyland 3518', type: 'Truck', capacity: 35000, status: 'On Trip', odometer: 98450, region: 'Rajasthan' },
    { id: 'v3', name: 'City Swift', plate: 'GJ15EF9012', model: 'Mahindra Supro', type: 'Van', capacity: 1200, status: 'Available', odometer: 55600, region: 'Gujarat' },
    { id: 'v4', name: 'Night Express', plate: 'GJ07GH3456', model: 'Tata LPT 1918', type: 'Truck', capacity: 19000, status: 'In Shop', odometer: 210800, region: 'Maharashtra' },
    { id: 'v5', name: 'Sabarmati Carrier', plate: 'GJ01IJ7890', model: 'Eicher Pro 3015', type: 'Truck', capacity: 15000, status: 'Available', odometer: 67200, region: 'Gujarat' },
    { id: 'v6', name: 'Quick Bike', plate: 'GJ04KL2345', model: 'Hero Splendor+', type: 'Bike', capacity: 80, status: 'Available', odometer: 22100, region: 'Gujarat' },
];

const insertVehicle = db.prepare(
    'INSERT INTO vehicles (id, name, license_plate, model, type, capacity, status, odometer, region) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
);
for (const v of vehicles) {
    insertVehicle.run(v.id, v.name, v.plate, v.model, v.type, v.capacity, v.status, v.odometer, v.region);
}
console.log(`✅ ${vehicles.length} vehicles inserted`);

// ── Drivers ─────────────────────────────────────────────────────────────────
const drivers = [
    { id: 'd1', name: 'Ramesh Bhai', email: 'ramesh@fleet.com', phone: '9876543210', lic: 'GJ0120191234', expiry: '2027-08-15', status: 'On Duty', score: 92 },
    { id: 'd2', name: 'Suresh Patel', email: 'suresh@fleet.com', phone: '9876543211', lic: 'GJ0320185678', expiry: '2026-03-20', status: 'On Duty', score: 87 },
    { id: 'd3', name: 'Dinesh Kumar', email: 'dinesh@fleet.com', phone: '9876543212', lic: 'GJ0720179012', expiry: '2025-12-10', status: 'On Duty', score: 78 },
    { id: 'd4', name: 'Mahesh Solanki', email: 'mahesh@fleet.com', phone: '9876543213', lic: 'GJ0520163456', expiry: '2024-06-30', status: 'Off Duty', score: 95 },
    { id: 'd5', name: 'Hitesh Shah', email: 'hitesh@fleet.com', phone: '9876543214', lic: 'GJ0120207890', expiry: '2028-01-25', status: 'On Duty', score: 100 },
];

const insertDriver = db.prepare(
    'INSERT INTO drivers (id, name, email, phone, license_number, license_expiry, status, safety_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);
for (const d of drivers) {
    insertDriver.run(d.id, d.name, d.email, d.phone, d.lic, d.expiry, d.status, d.score);
}
console.log(`✅ ${drivers.length} drivers inserted`);

// ── Trips ────────────────────────────────────────────────────────────────────
const trips = [
    { id: 't1', vid: 'v1', did: 'd1', origin: 'Ahmedabad', dest: 'Mumbai', cargo: 12000, status: 'Completed', oStart: 141800, oEnd: 142300, fCost: 8200, created: '2026-02-10 08:00:00', dispatched: '2026-02-10 09:00:00', completed: '2026-02-11 18:00:00' },
    { id: 't2', vid: 'v2', did: 'd2', origin: 'Surat', dest: 'Jaipur', cargo: 20000, status: 'Dispatched', oStart: 97900, oEnd: null, fCost: 14500, created: '2026-02-19 07:30:00', dispatched: '2026-02-19 08:30:00', completed: null },
    { id: 't3', vid: 'v3', did: 'd3', origin: 'Vadodara', dest: 'Ahmedabad', cargo: 800, status: 'Completed', oStart: 55400, oEnd: 55600, fCost: 600, created: '2026-02-15 10:00:00', dispatched: '2026-02-15 10:30:00', completed: '2026-02-15 14:00:00' },
    { id: 't4', vid: 'v5', did: 'd5', origin: 'Rajkot', dest: 'Bhavnagar', cargo: 9500, status: 'Completed', oStart: 66900, oEnd: 67200, fCost: 3100, created: '2026-02-17 06:00:00', dispatched: '2026-02-17 07:00:00', completed: '2026-02-17 15:30:00' },
    { id: 't5', vid: 'v1', did: 'd1', origin: 'Mumbai', dest: 'Pune', cargo: 6000, status: 'Draft', oStart: 142300, oEnd: null, fCost: 2100, created: '2026-02-21 09:00:00', dispatched: null, completed: null },
    { id: 't6', vid: 'v6', did: 'd3', origin: 'Gandhinagar', 'dest': 'Mehsana', cargo: 50, status: 'Completed', oStart: 22000, oEnd: 22100, fCost: 150, created: '2026-02-18 11:00:00', dispatched: '2026-02-18 11:15:00', completed: '2026-02-18 13:00:00' },
];

const insertTrip = db.prepare(`
  INSERT INTO trips (id, vehicle_id, driver_id, origin, destination, cargo_weight, status, odometer_at_start, odometer_at_end, estimated_fuel_cost, created_at, dispatched_at, completed_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
for (const t of trips) {
    insertTrip.run(t.id, t.vid, t.did, t.origin, t.dest, t.cargo, t.status, t.oStart, t.oEnd ?? null, t.fCost, t.created, t.dispatched ?? null, t.completed ?? null);
}
console.log(`✅ ${trips.length} trips inserted`);

// ── Maintenance Logs ─────────────────────────────────────────────────────────
const maintenance = [
    { id: 'm1', vid: 'v4', type: 'Engine Overhaul', cost: 45000, date: '2026-02-05', notes: 'Major engine service, injector replacement' },
    { id: 'm2', vid: 'v1', type: 'Tyre Replacement', cost: 12000, date: '2026-02-08', notes: 'All 6 tyres replaced' },
    { id: 'm3', vid: 'v2', type: 'Oil Change', cost: 2500, date: '2026-02-12', notes: 'Engine oil + oil filter' },
    { id: 'm4', vid: 'v3', type: 'Brake Service', cost: 3800, date: '2026-02-14', notes: 'Front brake pads replaced' },
    { id: 'm5', vid: 'v5', type: 'Battery Replacement', cost: 4500, date: '2026-02-16', notes: '12V 88Ah battery' },
    { id: 'm6', vid: 'v4', type: 'AC Repair', cost: 8000, date: '2026-02-20', notes: 'Compressor and coolant refill' },
];

const insertMaint = db.prepare(
    'INSERT INTO maintenance_logs (id, vehicle_id, type, cost, date, notes) VALUES (?, ?, ?, ?, ?, ?)'
);
for (const m of maintenance) {
    insertMaint.run(m.id, m.vid, m.type, m.cost, m.date, m.notes);
}
console.log(`✅ ${maintenance.length} maintenance logs inserted`);

// ── Fuel Logs ────────────────────────────────────────────────────────────────
const fuel = [
    { id: 'f1', vid: 'v1', liters: 180, cost: 22680, date: '2026-02-10', odo: 141800 },
    { id: 'f2', vid: 'v2', liters: 220, cost: 27720, date: '2026-02-19', odo: 97900 },
    { id: 'f3', vid: 'v3', liters: 30, cost: 2910, date: '2026-02-15', odo: 55400 },
    { id: 'f4', vid: 'v5', liters: 110, cost: 13860, date: '2026-02-17', odo: 66900 },
    { id: 'f5', vid: 'v1', liters: 95, cost: 11970, date: '2026-02-18', odo: 142100 },
    { id: 'f6', vid: 'v6', liters: 5, cost: 485, date: '2026-02-18', odo: 22000 },
];

const insertFuel = db.prepare(
    'INSERT INTO fuel_logs (id, vehicle_id, liters, cost, date, odometer_reading) VALUES (?, ?, ?, ?, ?, ?)'
);
for (const f of fuel) {
    insertFuel.run(f.id, f.vid, f.liters, f.cost, f.date, f.odo);
}
console.log(`✅ ${fuel.length} fuel logs inserted`);

// ── Expenses ─────────────────────────────────────────────────────────────────
const expenses = [
    { id: 'e1', tid: 't1', did: 'd1', vid: 'v1', dist: 500, fuel: 8200, misc: 1200, status: 'Approved' },
    { id: 'e2', tid: 't3', did: 'd3', vid: 'v3', dist: 120, fuel: 600, misc: 200, status: 'Approved' },
    { id: 'e3', tid: 't4', did: 'd5', vid: 'v5', dist: 300, fuel: 3100, misc: 500, status: 'Done' },
    { id: 'e4', tid: 't6', did: 'd3', vid: 'v6', dist: 100, fuel: 150, misc: 50, status: 'Approved' },
    { id: 'e5', tid: 't2', did: 'd2', vid: 'v2', dist: 900, fuel: 14500, misc: 2000, status: 'Pending' },
];

const insertExpense = db.prepare(
    'INSERT INTO expenses (id, trip_id, driver_id, vehicle_id, distance, fuel_expense, misc_expense, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);
for (const e of expenses) {
    insertExpense.run(e.id, e.tid, e.did, e.vid, e.dist, e.fuel, e.misc, e.status);
}
console.log(`✅ ${expenses.length} expenses inserted`);

db.pragma('foreign_keys = ON');
console.log('\n🎉 Database seeded successfully!');
console.log('\n📋 Login credentials (all passwords: password123):');
users.forEach(u => console.log(`   ${u.role.padEnd(18)} → ${u.email}`));

db.close();
