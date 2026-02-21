/**
 * Session-free auth: user identity sent via headers (no JWT).
 * Frontend sends X-User-Id and X-User-Role after login; we trust them for RBAC.
 */
export const authenticateToken = (req, res, next) => {
    const userId = req.headers['x-user-id'];
    const userRole = req.headers['x-user-role'];

    if (!userId || !userRole) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    req.user = { id: userId, role: userRole };
    next();
};
