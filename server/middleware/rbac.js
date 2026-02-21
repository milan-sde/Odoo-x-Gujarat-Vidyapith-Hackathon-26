import { hasPermission } from './rbacMap.js';

/**
 * Higher-order middleware to enforce RBAC.
 * @param {string} resource - The entity being accessed.
 * @param {string} action - The action being performed (CREATE, READ, etc).
 */
export const authorize = (resource, action) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({ error: 'Access denied: No role assigned' });
        }

        if (hasPermission(req.user.role, resource, action)) {
            return next();
        }

        res.status(403).json({
            error: `Access denied: Role '${req.user.role}' lacks '${action}' permission for '${resource}'`
        });
    };
};
