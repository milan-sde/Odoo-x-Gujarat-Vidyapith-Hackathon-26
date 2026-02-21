import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AppRole } from "@/types/auth";

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: AppRole[];
    fallback?: React.ReactNode;
}

/**
 * RoleGuard conditionally renders children based on the user's role.
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({
    children,
    allowedRoles,
    fallback = null
}) => {
    const { user } = useAuth();

    if (!user || !user.role || !allowedRoles.includes(user.role)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
};
