import type { AppRole } from "@/types/auth";

// ─── Route access (which pages each role can open) ───
export const ROLE_ROUTES: Record<AppRole, string[]> = {
  "Fleet Manager": [
    "/dashboard",
    "/vehicles",
    "/trips",
    "/maintenance",
    "/expenses",
    "/drivers",
    "/analytics",
  ],
  Dispatcher: ["/dashboard", "/vehicles", "/trips", "/drivers", "/maintenance"],
  "Safety Officer": [
    "/dashboard",
    "/vehicles",
    "/drivers",
    "/maintenance",
    "/trips",
  ],
  "Financial Analyst": [
    "/dashboard",
    "/vehicles",
    "/trips",
    "/maintenance",
    "/expenses",
    "/analytics",
  ],
};

export const ROLE_DEFAULT_ROUTE: Record<AppRole, string> = {
  "Fleet Manager": "/dashboard",
  Dispatcher: "/dashboard",
  "Safety Officer": "/dashboard",
  "Financial Analyst": "/analytics",
};

export function canAccessRoute(role: AppRole | null, path: string): boolean {
  if (!role) return false;
  const allowed = ROLE_ROUTES[role] || [];
  return allowed.includes(path);
}

// ─── Feature permissions (for UI: show/hide buttons and sections) ───

export function canCreateVehicle(role: AppRole | null): boolean {
  return role === "Fleet Manager";
}

export function canEditVehicle(role: AppRole | null): boolean {
  return role === "Fleet Manager";
}

export function canRetireOrDeleteVehicle(role: AppRole | null): boolean {
  return role === "Fleet Manager";
}

export function canAddMaintenance(role: AppRole | null): boolean {
  return role === "Fleet Manager";
}

export function canCreateTrip(role: AppRole | null): boolean {
  return role === "Dispatcher";
}

export function canDispatchOrCompleteTrip(role: AppRole | null): boolean {
  return role === "Dispatcher" || role === "Fleet Manager";
}

export function canCancelTrip(role: AppRole | null): boolean {
  return role === "Dispatcher" || role === "Fleet Manager";
}

export function canSuspendDriver(role: AppRole | null): boolean {
  return role === "Fleet Manager" || role === "Safety Officer";
}

export function canEditDriverCompliance(role: AppRole | null): boolean {
  return role === "Safety Officer" || role === "Fleet Manager";
}

export function canAddFuel(role: AppRole | null): boolean {
  return role === "Financial Analyst";
}

export function canViewFuelReports(role: AppRole | null): boolean {
  return (
    role === "Fleet Manager" ||
    role === "Safety Officer" ||
    role === "Financial Analyst"
  );
}

export function canAddOrEditExpenses(role: AppRole | null): boolean {
  return role === "Financial Analyst";
}

export function canViewExpenses(role: AppRole | null): boolean {
  return role === "Fleet Manager" || role === "Financial Analyst";
}

export function canViewAnalytics(role: AppRole | null): boolean {
  return role === "Fleet Manager" || role === "Financial Analyst";
}

export function canExportReports(role: AppRole | null): boolean {
  return role === "Fleet Manager" || role === "Financial Analyst";
}
