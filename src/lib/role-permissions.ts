import type { AppRole } from "@/contexts/AuthContext";

// Which routes each role can access
export const ROLE_ROUTES: Record<AppRole, string[]> = {
  manager: ["/dashboard", "/vehicles", "/trips", "/maintenance", "/expenses", "/drivers", "/analytics"],
  dispatcher: ["/dashboard", "/vehicles", "/trips", "/drivers"],
  safety_officer: ["/dashboard", "/vehicles", "/maintenance", "/drivers"],
  financial_analyst: ["/dashboard", "/expenses", "/analytics"],
};

// Default landing page per role
export const ROLE_DEFAULT_ROUTE: Record<AppRole, string> = {
  manager: "/dashboard",
  dispatcher: "/dashboard",
  safety_officer: "/dashboard",
  financial_analyst: "/dashboard",
};

export function canAccessRoute(role: AppRole | null, path: string): boolean {
  if (!role) return false;
  return ROLE_ROUTES[role].includes(path);
}
