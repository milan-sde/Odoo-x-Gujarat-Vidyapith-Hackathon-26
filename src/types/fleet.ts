// ── Entity Types ──

export type VehicleStatus = "Available" | "On Trip" | "In Shop" | "Retired";
export type VehicleType = "Truck" | "Van" | "Bike";
export type TripStatus = "Draft" | "Dispatched" | "Completed" | "Cancelled";
export type DriverStatus = "On Duty" | "Off Duty" | "Suspended";
export type UserRole = "Manager" | "Dispatcher" | "Safety Officer" | "Financial Analyst";

export interface Vehicle {
  id: string;
  name: string;
  model: string;
  licensePlate: string;
  type: VehicleType;
  maxLoad: number; // kg
  odometer: number; // km
  status: VehicleStatus;
  region: string;
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseExpiry: string; // ISO date
  status: DriverStatus;
  safetyScore: number; // 0-100
  tripsCompleted: number;
  totalTrips: number;
  complaints: number;
}

export interface Trip {
  id: string;
  vehicleId: string;
  driverId: string;
  origin: string;
  destination: string;
  cargoWeight: number; // kg
  estimatedFuelCost: number;
  status: TripStatus;
  createdAt: string;
  dispatchedAt?: string;
  completedAt?: string;
  odometerAtStart?: number;
  odometerAtEnd?: number;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  type: string; // e.g. "Oil Change", "Tire Replacement"
  date: string;
  cost: number;
  notes: string;
  completedAt?: string | null; // null = still in progress
}

export interface FuelEntry {
  id: string;
  vehicleId: string;
  liters: number;
  cost: number;
  date: string;
  odometer: number;
}

export type ExpenseStatus = "Pending" | "Approved" | "Done";

export interface Expense {
  id: string;
  tripId: string;
  driverId: string;
  vehicleId: string;
  distance: number; // km
  fuelExpense: number;
  miscExpense: number;
  status: ExpenseStatus;
}

export interface User {
  email: string;
  name: string;
  role: UserRole;
}
