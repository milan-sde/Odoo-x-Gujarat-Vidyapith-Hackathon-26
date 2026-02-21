import type { Vehicle, Driver, Trip, MaintenanceLog, FuelEntry, Expense } from "@/types/fleet";

export const mockVehicles: Vehicle[] = [
  { id: "v1", name: "Hauler Alpha", model: "Volvo FH16", licensePlate: "ABC-1234", type: "Truck", maxLoad: 18000, odometer: 124500, status: "Available", region: "North" },
  { id: "v2", name: "City Runner", model: "Ford Transit", licensePlate: "DEF-5678", type: "Van", maxLoad: 1200, odometer: 67800, status: "On Trip", region: "Central" },
  { id: "v3", name: "Quick Dash", model: "Honda CB500X", licensePlate: "GHI-9012", type: "Bike", maxLoad: 30, odometer: 12300, status: "Available", region: "South" },
  { id: "v4", name: "Heavy Duty", model: "Scania R500", licensePlate: "JKL-3456", type: "Truck", maxLoad: 22000, odometer: 210000, status: "In Shop", region: "North" },
  { id: "v5", name: "Metro Van", model: "Mercedes Sprinter", licensePlate: "MNO-7890", type: "Van", maxLoad: 1500, odometer: 89200, status: "Available", region: "Central" },
  { id: "v6", name: "Express Bike", model: "Yamaha MT-07", licensePlate: "PQR-1122", type: "Bike", maxLoad: 25, odometer: 8400, status: "On Trip", region: "South" },
  { id: "v7", name: "Road King", model: "MAN TGX", licensePlate: "STU-3344", type: "Truck", maxLoad: 20000, odometer: 175000, status: "Available", region: "East" },
  { id: "v8", name: "Old Timer", model: "Isuzu NPR", licensePlate: "VWX-5566", type: "Truck", maxLoad: 5000, odometer: 340000, status: "Retired", region: "West" },
];

export const mockDrivers: Driver[] = [
  { id: "d1", name: "Carlos Mendez", email: "carlos@fleet.com", phone: "+1-555-0101", licenseNumber: "DL-001", licenseExpiry: "2026-08-15", status: "On Duty", safetyScore: 92, tripsCompleted: 187, totalTrips: 195, complaints: 2 },
  { id: "d2", name: "Aisha Patel", email: "aisha@fleet.com", phone: "+1-555-0102", licenseNumber: "DL-002", licenseExpiry: "2025-03-01", status: "On Duty", safetyScore: 88, tripsCompleted: 143, totalTrips: 150, complaints: 4 },
  { id: "d3", name: "James O'Brien", email: "james@fleet.com", phone: "+1-555-0103", licenseNumber: "DL-003", licenseExpiry: "2027-11-20", status: "Off Duty", safetyScore: 95, tripsCompleted: 220, totalTrips: 225, complaints: 1 },
  { id: "d4", name: "Mei Lin", email: "mei@fleet.com", phone: "+1-555-0104", licenseNumber: "DL-004", licenseExpiry: "2024-12-01", status: "Suspended", safetyScore: 62, tripsCompleted: 78, totalTrips: 102, complaints: 8 },
  { id: "d5", name: "Omar Hassan", email: "omar@fleet.com", phone: "+1-555-0105", licenseNumber: "DL-005", licenseExpiry: "2026-06-10", status: "On Duty", safetyScore: 97, tripsCompleted: 310, totalTrips: 315, complaints: 0 },
];

export const mockTrips: Trip[] = [
  { id: "t1", vehicleId: "v2", driverId: "d1", origin: "Warehouse A", destination: "Downtown Hub", cargoWeight: 800, estimatedFuelCost: 120, status: "Dispatched", createdAt: "2026-02-20T08:00:00Z", dispatchedAt: "2026-02-20T09:00:00Z" },
  { id: "t2", vehicleId: "v6", driverId: "d2", origin: "Central Depot", destination: "Eastside Mall", cargoWeight: 15, estimatedFuelCost: 25, status: "Dispatched", createdAt: "2026-02-20T10:00:00Z", dispatchedAt: "2026-02-20T10:30:00Z" },
  { id: "t3", vehicleId: "v1", driverId: "d5", origin: "Port Terminal", destination: "Distribution Center", cargoWeight: 15000, estimatedFuelCost: 680, status: "Completed", createdAt: "2026-02-19T06:00:00Z", dispatchedAt: "2026-02-19T07:00:00Z", completedAt: "2026-02-19T18:00:00Z" },
  { id: "t4", vehicleId: "v5", driverId: "d3", origin: "Warehouse B", destination: "Airport Cargo", cargoWeight: 1100, estimatedFuelCost: 150, status: "Draft", createdAt: "2026-02-21T07:00:00Z" },
  { id: "t5", vehicleId: "v7", driverId: "d1", origin: "Factory Floor", destination: "Rail Yard", cargoWeight: 18000, estimatedFuelCost: 720, status: "Completed", createdAt: "2026-02-18T05:00:00Z", dispatchedAt: "2026-02-18T06:00:00Z", completedAt: "2026-02-18T20:00:00Z" },
  { id: "t6", vehicleId: "v1", driverId: "d5", origin: "Warehouse A", destination: "Retail Store #4", cargoWeight: 12000, estimatedFuelCost: 500, status: "Cancelled", createdAt: "2026-02-17T09:00:00Z" },
];

export const mockMaintenanceLogs: MaintenanceLog[] = [
  { id: "m1", vehicleId: "v4", type: "Engine Overhaul", date: "2026-02-18", cost: 4500, notes: "Major engine rebuild, estimated 5 days" },
  { id: "m2", vehicleId: "v1", type: "Oil Change", date: "2026-02-15", cost: 120, notes: "Regular scheduled maintenance" },
  { id: "m3", vehicleId: "v2", type: "Tire Replacement", date: "2026-02-10", cost: 680, notes: "All 4 tires replaced" },
  { id: "m4", vehicleId: "v7", type: "Brake Inspection", date: "2026-02-12", cost: 250, notes: "Brake pads at 40%, monitoring" },
  { id: "m5", vehicleId: "v8", type: "Full Inspection", date: "2026-01-20", cost: 800, notes: "Vehicle deemed unfit for service, retired" },
];

export const mockFuelEntries: FuelEntry[] = [
  { id: "f1", vehicleId: "v1", liters: 280, cost: 420, date: "2026-02-19", odometer: 124500 },
  { id: "f2", vehicleId: "v2", liters: 55, cost: 82.5, date: "2026-02-18", odometer: 67800 },
  { id: "f3", vehicleId: "v5", liters: 60, cost: 90, date: "2026-02-17", odometer: 89200 },
  { id: "f4", vehicleId: "v7", liters: 300, cost: 450, date: "2026-02-16", odometer: 175000 },
  { id: "f5", vehicleId: "v1", liters: 290, cost: 435, date: "2026-02-14", odometer: 124000 },
  { id: "f6", vehicleId: "v2", liters: 50, cost: 75, date: "2026-02-12", odometer: 67500 },
  { id: "f7", vehicleId: "v4", liters: 320, cost: 480, date: "2026-02-10", odometer: 209500 },
  { id: "f8", vehicleId: "v6", liters: 12, cost: 18, date: "2026-02-15", odometer: 8400 },
];

export const mockExpenses: Expense[] = [
  { id: "e1", tripId: "t3", driverId: "d5", vehicleId: "v1", distance: 1000, fuelExpense: 19000, miscExpense: 3000, status: "Done" },
  { id: "e2", tripId: "t5", driverId: "d1", vehicleId: "v7", distance: 850, fuelExpense: 15000, miscExpense: 2500, status: "Done" },
  { id: "e3", tripId: "t1", driverId: "d1", vehicleId: "v2", distance: 120, fuelExpense: 2400, miscExpense: 500, status: "Pending" },
  { id: "e4", tripId: "t2", driverId: "d2", vehicleId: "v6", distance: 45, fuelExpense: 800, miscExpense: 200, status: "Approved" },
];
