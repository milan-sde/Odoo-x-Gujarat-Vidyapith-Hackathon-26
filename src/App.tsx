import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FleetProvider } from "@/contexts/FleetContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { canAccessRoute, ROLE_DEFAULT_ROUTE } from "@/lib/role-permissions";
import AppLayout from "@/components/AppLayout";
import LoginPage from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import VehicleRegistry from "@/pages/VehicleRegistry";
import TripDispatcher from "@/pages/TripDispatcher";
import MaintenancePage from "@/pages/Maintenance";
import ExpensesPage from "@/pages/Expenses";
import DriversPage from "@/pages/Drivers";
import AnalyticsPage from "@/pages/Analytics";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, path }: { children: React.ReactNode; path: string }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // Check role-based access
  if (!canAccessRoute(user.role, path)) {
    const defaultRoute = user.role ? ROLE_DEFAULT_ROUTE[user.role] : "/dashboard";
    return <Navigate to={defaultRoute} replace />;
  }

  return <AppLayout>{children}</AppLayout>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
      <Route path="/dashboard" element={<ProtectedRoute path="/dashboard"><Dashboard /></ProtectedRoute>} />
      <Route path="/vehicles" element={<ProtectedRoute path="/vehicles"><VehicleRegistry /></ProtectedRoute>} />
      <Route path="/trips" element={<ProtectedRoute path="/trips"><TripDispatcher /></ProtectedRoute>} />
      <Route path="/maintenance" element={<ProtectedRoute path="/maintenance"><MaintenancePage /></ProtectedRoute>} />
      <Route path="/expenses" element={<ProtectedRoute path="/expenses"><ExpensesPage /></ProtectedRoute>} />
      <Route path="/drivers" element={<ProtectedRoute path="/drivers"><DriversPage /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute path="/analytics"><AnalyticsPage /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <FleetProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </FleetProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
