import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { Vehicle, Driver, Trip, MaintenanceLog, FuelEntry, Expense } from "@/types/fleet";
import { toast } from "@/hooks/use-toast";

interface FleetContextType {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  fuelEntries: FuelEntry[];
  expenses: Expense[];
  loading: boolean;

  addVehicle: (v: Omit<Vehicle, "id">) => Promise<void>;
  updateVehicle: (id: string, v: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;

  addDriver: (d: Omit<Driver, "id">) => Promise<void>;
  updateDriver: (id: string, d: Partial<Driver>) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;

  addTrip: (t: Omit<Trip, "id">) => Promise<void>;
  createTripAndDispatch: (t: Omit<Trip, "id">) => Promise<boolean>;
  updateTrip: (id: string, t: Partial<Trip>) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
  dispatchTrip: (id: string) => Promise<void>;
  completeTrip: (id: string, endOdometer: number) => Promise<void>;

  addMaintenanceLog: (m: Omit<MaintenanceLog, "id">) => Promise<void>;
  completeMaintenance: (id: string) => Promise<void>;
  addFuelEntry: (f: Omit<FuelEntry, "id">) => Promise<void>;
  addExpense: (e: Omit<Expense, "id">) => Promise<void>;

  refreshData: () => Promise<void>;
}

const FleetContext = createContext<FleetContextType | null>(null);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const USER_STORAGE_KEY = "pixel_perfect_auth_user";

function getAuthHeaders(): Record<string, string> {
  const base = { "Content-Type": "application/json" };
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return base;
  try {
    const user = JSON.parse(raw);
    const id = user?.id != null ? String(user.id).trim() : "";
    const role = user?.role != null ? String(user.role).trim() : "";
    if (!id || !role) return base;
    return { ...base, "X-User-Id": id, "X-User-Role": role };
  } catch {
    return base;
  }
}

export const FleetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [fuelEntries, setFuelEntries] = useState<FuelEntry[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    const headers = getAuthHeaders();
    if (!headers["X-User-Id"]) return setLoading(false);
    try {
      // Use allSettled so a 403 on one endpoint (e.g. fuel/expenses for Dispatcher)
      // doesn't prevent other data from loading.
      const safe = (path: string) =>
        fetch(`${API_URL}/api/${path}`, { headers }).then(async (r) => {
          if (r.status === 403) return [];          // no permission → empty
          if (!r.ok) throw new Error(await r.text());
          return r.json();
        }).catch(() => []);                         // network error → empty

      const [v, d, t, m, f, e] = await Promise.all([
        safe("vehicles"),
        safe("drivers"),
        safe("trips"),
        safe("maintenance"),
        safe("fuel"),
        safe("expenses"),
      ]);
      setVehicles(v ?? []);
      setDrivers(d ?? []);
      setTrips(t ?? []);
      setMaintenanceLogs(m ?? []);
      setFuelEntries(f ?? []);
      setExpenses(e ?? []);
    } catch (error: any) {
      console.error("[FleetContext] Refresh Error:", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 10000);
    window.addEventListener("focus", refreshData);
    window.addEventListener("fleet-auth-change", refreshData);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refreshData);
      window.removeEventListener("fleet-auth-change", refreshData);
    };
  }, [refreshData]);

  const api = async (method: string, endpoint: string, body?: any) => {
    const headers = getAuthHeaders();
    try {
      const res = await fetch(`${API_URL}/api/${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.ok) {
        refreshData();
        return true;
      }
      const err = res.headers.get("content-type")?.includes("application/json")
        ? await res.json()
        : { error: await res.text() };
      toast({ title: "Error", description: err.error || "Unknown error", variant: "destructive" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
    return false;
  };

  const createTripAndDispatch = useCallback(
    async (t: Omit<Trip, "id">) => {
      const headers = getAuthHeaders();
      try {
        const createRes = await fetch(`${API_URL}/api/trips`, {
          method: "POST",
          headers,
          body: JSON.stringify({ ...t, status: "Draft" }),
        });
        if (!createRes.ok) {
          const err = await createRes.json().catch(() => ({}));
          toast({ title: "Error", description: err.error || "Create failed", variant: "destructive" });
          return false;
        }
        const created = await createRes.json();
        const tripId = created?.id;
        if (tripId) {
          await fetch(`${API_URL}/api/trips/${tripId}/dispatch`, { method: "PATCH", headers });
        }
        await refreshData();
        return true;
      } catch (e: any) {
        toast({ title: "Error", description: e?.message || "Failed", variant: "destructive" });
        return false;
      }
    },
    [refreshData]
  );

  return (
    <FleetContext.Provider
      value={{
        vehicles,
        drivers,
        trips,
        maintenanceLogs,
        fuelEntries,
        expenses,
        loading,
        addVehicle: (v) => api("POST", "vehicles", v).then(() => { }),
        updateVehicle: (id, v) => api("PATCH", `vehicles/${id}`, v).then(() => { }),
        deleteVehicle: (id) => api("DELETE", `vehicles/${id}`).then(() => { }),
        addDriver: (d) => api("POST", "drivers", d).then(() => { }),
        updateDriver: (id, d) => api("PATCH", `drivers/${id}`, d).then(() => { }),
        deleteDriver: (id) => api("DELETE", `drivers/${id}`).then(() => { }),
        addTrip: (t) => api("POST", "trips", t).then(() => { }),
        createTripAndDispatch,
        updateTrip: (id, t) => api("PATCH", `trips/${id}`, t).then(() => { }),
        deleteTrip: (id) => api("DELETE", `trips/${id}`).then(() => { }),
        dispatchTrip: (id) => api("PATCH", `trips/${id}/dispatch`, {}).then(() => { }),
        completeTrip: (id, odo) => api("PATCH", `trips/${id}/complete`, { endOdometer: odo }).then(() => { }),
        addMaintenanceLog: (m) => api("POST", "maintenance", m).then(() => { }),
        completeMaintenance: (id) => api("PATCH", `maintenance/${id}/complete`, {}).then(() => { }),
        addFuelEntry: (f) => api("POST", "fuel", f).then(() => { }),
        addExpense: (e) => api("POST", "expenses", e).then(() => { }),
        refreshData,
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
