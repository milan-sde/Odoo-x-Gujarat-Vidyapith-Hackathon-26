import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { Vehicle, Driver, Trip, MaintenanceLog, FuelEntry, Expense } from "@/types/fleet";
import { mockVehicles, mockDrivers, mockTrips, mockMaintenanceLogs, mockFuelEntries, mockExpenses } from "@/data/mock-data";

interface FleetContextType {
  // Vehicles
  vehicles: Vehicle[];
  addVehicle: (v: Omit<Vehicle, "id">) => void;
  updateVehicle: (id: string, v: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  // Drivers
  drivers: Driver[];
  addDriver: (d: Omit<Driver, "id">) => void;
  updateDriver: (id: string, d: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;

  // Trips
  trips: Trip[];
  addTrip: (t: Omit<Trip, "id">) => void;
  updateTrip: (id: string, t: Partial<Trip>) => void;

  // Maintenance
  maintenanceLogs: MaintenanceLog[];
  addMaintenanceLog: (m: Omit<MaintenanceLog, "id">) => void;

  // Fuel
  fuelEntries: FuelEntry[];
  addFuelEntry: (f: Omit<FuelEntry, "id">) => void;

  // Expenses
  expenses: Expense[];
  addExpense: (e: Omit<Expense, "id">) => void;
}

const FleetContext = createContext<FleetContextType | null>(null);

let idCounter = 1000;
const genId = (prefix: string) => `${prefix}${++idCounter}`;

export const FleetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [trips, setTrips] = useState<Trip[]>(mockTrips);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(mockMaintenanceLogs);
  const [fuelEntries, setFuelEntries] = useState<FuelEntry[]>(mockFuelEntries);
  const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);

  // Vehicle CRUD
  const addVehicle = useCallback((v: Omit<Vehicle, "id">) => {
    setVehicles((prev) => [...prev, { ...v, id: genId("v") }]);
  }, []);
  const updateVehicle = useCallback((id: string, v: Partial<Vehicle>) => {
    setVehicles((prev) => prev.map((x) => (x.id === id ? { ...x, ...v } : x)));
  }, []);
  const deleteVehicle = useCallback((id: string) => {
    setVehicles((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // Driver CRUD
  const addDriver = useCallback((d: Omit<Driver, "id">) => {
    setDrivers((prev) => [...prev, { ...d, id: genId("d") }]);
  }, []);
  const updateDriver = useCallback((id: string, d: Partial<Driver>) => {
    setDrivers((prev) => prev.map((x) => (x.id === id ? { ...x, ...d } : x)));
  }, []);
  const deleteDriver = useCallback((id: string) => {
    setDrivers((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // Trip CRUD
  const addTrip = useCallback((t: Omit<Trip, "id">) => {
    setTrips((prev) => [...prev, { ...t, id: genId("t") }]);
  }, []);
  const updateTrip = useCallback((id: string, t: Partial<Trip>) => {
    setTrips((prev) => prev.map((x) => (x.id === id ? { ...x, ...t } : x)));
  }, []);

  // Maintenance
  const addMaintenanceLog = useCallback((m: Omit<MaintenanceLog, "id">) => {
    setMaintenanceLogs((prev) => [...prev, { ...m, id: genId("m") }]);
    setVehicles((prev) => prev.map((v) => (v.id === m.vehicleId ? { ...v, status: "In Shop" as const } : v)));
  }, []);

  // Fuel
  const addFuelEntry = useCallback((f: Omit<FuelEntry, "id">) => {
    setFuelEntries((prev) => [...prev, { ...f, id: genId("f") }]);
  }, []);

  // Expenses
  const addExpense = useCallback((e: Omit<Expense, "id">) => {
    setExpenses((prev) => [...prev, { ...e, id: genId("e") }]);
  }, []);

  return (
    <FleetContext.Provider
      value={{
        vehicles, addVehicle, updateVehicle, deleteVehicle,
        drivers, addDriver, updateDriver, deleteDriver,
        trips, addTrip, updateTrip,
        maintenanceLogs, addMaintenanceLog,
        fuelEntries, addFuelEntry,
        expenses, addExpense,
      }}
    >
      {children}
    </FleetContext.Provider>
  );
};

export const useFleet = () => {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error("useFleet must be used within FleetProvider");
  return ctx;
};
