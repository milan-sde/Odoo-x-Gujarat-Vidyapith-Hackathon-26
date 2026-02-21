import db from '../db/index.js';

/**
 * WorkflowService: The central engine for FleetFlow business logic.
 * Enforces strict status transitions and automated system rules.
 */
export const WorkflowService = {
    // --- Validation Rules ---

    /**
     * Ensures cargo weight does not exceed vehicle capacity.
     */
    validateCargoWeight: (vehicleId, cargoWeight) => {
        const vehicle = db.prepare('SELECT capacity as maxLoad FROM vehicles WHERE id = ?').get(vehicleId);
        if (!vehicle) throw new Error('Vehicle not found');
        if (cargoWeight > vehicle.maxLoad) {
            throw new Error(`Cargo weight (${cargoWeight}kg) exceeds vehicle capacity (${vehicle.maxLoad}kg)`);
        }
        return true;
    },

    /**
     * Ensures driver is on duty and license is not expired.
     */
    validateLicense: (driverId) => {
        const driver = db.prepare('SELECT status, license_expiry FROM drivers WHERE id = ?').get(driverId);
        if (!driver) throw new Error('Driver not found');
        if (driver.status !== 'On Duty') throw new Error(`Driver status is ${driver.status}`);

        const isExpired = new Date(driver.license_expiry) < new Date();
        if (isExpired) throw new Error('Driver license has expired');
        return true;
    },

    // --- Status Transitions ---

    /**
     * Centralized vehicle status management.
     */
    transitionVehicleStatus: (vehicleId, newStatus) => {
        const validStatuses = ['Available', 'On Trip', 'In Shop', 'Retired'];
        if (!validStatuses.includes(newStatus)) throw new Error('Invalid vehicle status');

        db.prepare('UPDATE vehicles SET status = ? WHERE id = ?').run(newStatus, vehicleId);
    },

    // --- Read Operations ---

    getVehicles: () => {
        return db.prepare(`
            SELECT id, name, license_plate as licensePlate, model, type, capacity as maxLoad, status, odometer, region 
            FROM vehicles
        `).all();
    },

    getDrivers: () => {
        const drivers = db.prepare(`
            SELECT id, name, email, phone, license_number as licenseNumber, 
                   license_expiry as licenseExpiry, status, safety_score as safetyScore 
            FROM drivers
        `).all();
        // Compute trip completion stats per driver
        const tripCounts = db.prepare(`
            SELECT driver_id, 
                   COUNT(*) as totalTrips, 
                   SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as tripsCompleted
            FROM trips GROUP BY driver_id
        `).all();
        const byDriver = Object.fromEntries(tripCounts.map(r => [r.driver_id, { totalTrips: r.totalTrips || 0, tripsCompleted: r.tripsCompleted || 0 }]));
        return drivers.map(d => ({
            ...d,
            totalTrips: byDriver[d.id]?.totalTrips ?? 0,
            tripsCompleted: byDriver[d.id]?.tripsCompleted ?? 0,
            complaints: 0  // placeholder for future compliance tracking
        }));
    },

    getTrips: () => {
        return db.prepare(`
            SELECT id, vehicle_id as vehicleId, driver_id as driverId, origin, destination, 
                   cargo_weight as cargoWeight, status, odometer_at_start as odometerAtStart, 
                   odometer_at_end as odometerAtEnd, estimated_fuel_cost as estimatedFuelCost, 
                   created_at as createdAt, dispatched_at as dispatchedAt, completed_at as completedAt 
            FROM trips
        `).all();
    },

    getMaintenanceLogs: () => {
        return db.prepare(`
            SELECT id, vehicle_id as vehicleId, type, cost, date, notes, completed_at as completedAt
            FROM maintenance_logs
        `).all();
    },

    getFuelEntries: () => {
        return db.prepare(`
            SELECT id, vehicle_id as vehicleId, liters, cost, date, odometer_reading as odometer 
            FROM fuel_logs
        `).all();
    },

    getExpenses: () => {
        return db.prepare(`
            SELECT id, trip_id as tripId, driver_id as driverId, vehicle_id as vehicleId, 
                   distance, fuel_expense as fuelExpense, misc_expense as miscExpense, status 
            FROM expenses
        `).all();
    },

    // --- Core Workflows ---

    createTrip: (tripData) => {
        const { vehicleId, driverId, cargoWeight } = tripData;

        // 1. Business Logic Validations
        WorkflowService.validateCargoWeight(vehicleId, cargoWeight);
        WorkflowService.validateLicense(driverId);

        // 2. State Check
        const vehicle = db.prepare('SELECT status, odometer FROM vehicles WHERE id = ?').get(vehicleId);
        if (vehicle.status !== 'Available') throw new Error(`Vehicle is currently ${vehicle.status}`);

        // 3. Create Record
        const id = 't' + Date.now();
        const odometerAtStart = vehicle.odometer;
        const estimatedFuelCost = tripData.estimatedFuelCost ?? 0;

        db.prepare(`
            INSERT INTO trips (id, vehicle_id, driver_id, origin, destination, cargo_weight, odometer_at_start, estimated_fuel_cost, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Draft')
        `).run(id, vehicleId, driverId, tripData.origin, tripData.destination, cargoWeight, odometerAtStart, estimatedFuelCost);

        return { id, ...tripData, odometerAtStart, estimatedFuelCost };
    },

    dispatchTrip: (tripId) => {
        const trip = db.prepare('SELECT vehicle_id, status FROM trips WHERE id = ?').get(tripId);
        if (!trip) throw new Error('Trip not found');
        if (trip.status !== 'Draft') throw new Error('Only Draft trips can be dispatched');

        const transaction = db.transaction(() => {
            db.prepare('UPDATE trips SET status = ?, dispatched_at = CURRENT_TIMESTAMP WHERE id = ?')
                .run('Dispatched', tripId);

            WorkflowService.transitionVehicleStatus(trip.vehicle_id, 'On Trip');
        });
        transaction();
    },

    completeTrip: (tripId, endOdometer) => {
        const trip = db.prepare('SELECT vehicle_id, odometer_at_start FROM trips WHERE id = ?').get(tripId);
        if (!trip) throw new Error('Trip not found');

        if (endOdometer < trip.odometer_at_start) {
            throw new Error('End odometer cannot be less than start odometer');
        }

        const transaction = db.transaction(() => {
            db.prepare(`
                UPDATE trips SET status = 'Completed', odometer_at_end = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?
            `).run(endOdometer, tripId);

            // Update Vehicle: Back to Available + Odometer update
            db.prepare('UPDATE vehicles SET status = \'Available\', odometer = ? WHERE id = ?')
                .run(endOdometer, trip.vehicle_id);
        });
        transaction();
    },

    addMaintenance: (logData) => {
        const id = 'm' + Date.now();
        const { vehicleId, type, cost, date, notes } = logData;

        const transaction = db.transaction(() => {
            db.prepare(`
                INSERT INTO maintenance_logs (id, vehicle_id, type, cost, date, notes) 
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(id, vehicleId, type, cost, date, notes);

            // Only move vehicle to In Shop if it is currently Available
            // (do not override On Trip or Retired status)
            const vehicle = db.prepare('SELECT status FROM vehicles WHERE id = ?').get(vehicleId);
            if (vehicle && vehicle.status === 'Available') {
                WorkflowService.transitionVehicleStatus(vehicleId, 'In Shop');
            }
        });
        transaction();
        return { id, ...logData };
    },

    completeMaintenance: (logId) => {
        const log = db.prepare('SELECT vehicle_id FROM maintenance_logs WHERE id = ?').get(logId);
        if (!log) throw new Error('Maintenance log not found');

        const transaction = db.transaction(() => {
            db.prepare('UPDATE maintenance_logs SET completed_at = CURRENT_TIMESTAMP WHERE id = ?').run(logId);

            // Only restore vehicle to Available if it was In Shop
            // (prevents overriding an On Trip status set by a concurrent dispatch)
            const vehicle = db.prepare('SELECT status FROM vehicles WHERE id = ?').get(log.vehicle_id);
            if (vehicle && vehicle.status === 'In Shop') {
                WorkflowService.transitionVehicleStatus(log.vehicle_id, 'Available');
            }
        });
        transaction();
        return { success: true };
    },

    addFuelEntry: (fuelData) => {
        const id = 'f' + Date.now();
        const { vehicleId, liters, cost, date, odometer } = fuelData;

        db.prepare(`
            INSERT INTO fuel_logs (id, vehicle_id, liters, cost, date, odometer_reading) 
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(id, vehicleId, liters, cost, date, odometer);

        return { id, ...fuelData };
    },

    addExpense: (expenseData) => {
        const id = 'e' + Date.now();
        const { tripId, driverId, vehicleId, distance, fuelExpense, miscExpense, status } = expenseData;

        const statusVal = status || 'Pending';

        db.prepare(`
            INSERT INTO expenses (id, trip_id, driver_id, vehicle_id, distance, fuel_expense, misc_expense, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            tripId,
            driverId,
            vehicleId,
            distance || 0,
            fuelExpense || 0,
            miscExpense || 0,
            statusVal
        );

        return { id, ...expenseData };
    }
};
