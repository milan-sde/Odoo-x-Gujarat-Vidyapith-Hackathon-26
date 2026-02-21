import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ProtectedRoute ensures only authenticated users can access child routes.
 */
export const ProtectedRoute = () => {
    const { user, loading } = useAuth();

    if (loading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};
