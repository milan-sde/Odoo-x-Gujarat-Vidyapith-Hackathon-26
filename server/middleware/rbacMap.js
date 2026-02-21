/**
 * FleetFlow RBAC Permission Map
 * Aligned with: Fleet Manager, Dispatcher, Safety Officer, Financial Analyst rights.
 */

const ROLES = {
    MANAGER: 'Fleet Manager',
    DISPATCHER: 'Dispatcher',
    SAFETY: 'Safety Officer',
    ANALYST: 'Financial Analyst'
};

const PERMISSIONS = {
    // 1. Fleet Manager: Full dashboard, vehicles CRUD, maintenance add, trips force-complete/cancel, suspend driver. No fuel edit.
    [ROLES.MANAGER]: {
        vehicles: ['CREATE', 'READ', 'UPDATE', 'DELETE'],
        drivers: ['CREATE', 'READ', 'UPDATE'],
        trips: ['READ', 'UPDATE'],
        maintenance: ['CREATE', 'READ', 'UPDATE'],
        fuel: ['READ'],
        expenses: ['READ'],
        reports: ['READ']
    },
    // 2. Dispatcher: Available vehicles/drivers, trips CRUD. No analytics, no fuel/expense reports, no maintenance add, no vehicle/driver edit.
    [ROLES.DISPATCHER]: {
        vehicles: ['READ'],
        drivers: ['READ'],
        trips: ['CREATE', 'READ', 'UPDATE', 'DELETE'],
        maintenance: ['READ'],
        fuel: [],
        expenses: [],
        reports: []
    },
    // 3. Safety Officer: Driver profiles, safety score, suspend/reinstate, license expiry. No trips create, no vehicles edit, no fuel add.
    [ROLES.SAFETY]: {
        vehicles: ['READ'],
        drivers: ['CREATE', 'READ', 'UPDATE'],
        trips: ['READ'],
        maintenance: ['READ'],
        fuel: ['READ'],
        expenses: ['READ'],
        reports: ['READ']
    },
    // 4. Financial Analyst: Fuel logs, expense entries, reports, export. No dispatch, no vehicles, no driver status.
    [ROLES.ANALYST]: {
        vehicles: ['READ'],
        drivers: ['READ'],
        trips: ['READ'],
        maintenance: ['READ'],
        fuel: ['CREATE', 'READ'],
        expenses: ['CREATE', 'READ', 'UPDATE', 'DELETE'],
        reports: ['READ']
    }
};

/**
 * Check if role has permission for action on resource.
 * @param {string} role - User role.
 * @param {string} resource - e.g. 'vehicles', 'trips'.
 * @param {string} action - 'CREATE' | 'READ' | 'UPDATE' | 'DELETE'.
 * @returns {boolean}
 */
const hasPermission = (role, resource, action) => {
    const rolePermissions = PERMISSIONS[role];
    if (!rolePermissions || !rolePermissions[resource]) return false;
    return rolePermissions[resource].includes(action.toUpperCase());
};

export { ROLES, PERMISSIONS, hasPermission };
