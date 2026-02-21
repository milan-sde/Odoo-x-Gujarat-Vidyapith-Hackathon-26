import { WorkflowService } from '../services/workflowService.js';
import db from '../db/index.js';

export const FleetController = {
    // --- Vehicles ---
    getAllVehicles: (req, res) => {
        try {
            res.json(WorkflowService.getVehicles());
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    createVehicle: (req, res) => {
        try {
            const id = 'v' + Date.now();
            const { name, licensePlate, model, type, maxLoad, status, odometer, region } = req.body;
            const capacity = maxLoad ?? req.body.capacity;

            db.prepare(`
                INSERT INTO vehicles (id, name, license_plate, model, type, capacity, status, odometer, region) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(id, name ?? '', licensePlate, model, type ?? 'Truck', capacity, status ?? 'Available', odometer ?? 0, region ?? null);

            res.status(201).json({ id, name, licensePlate, model, type, maxLoad: capacity, status, odometer, region });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    updateVehicle: (req, res) => {
        try {
            const fields = req.body;
            const updates = [];
            const values = [];

            if (fields.name !== undefined) { updates.push('name = ?'); values.push(fields.name); }
            if (fields.licensePlate) { updates.push('license_plate = ?'); values.push(fields.licensePlate); }
            if (fields.model) { updates.push('model = ?'); values.push(fields.model); }
            if (fields.type) { updates.push('type = ?'); values.push(fields.type); }
            if (fields.maxLoad !== undefined || fields.capacity !== undefined) { updates.push('capacity = ?'); values.push(fields.maxLoad ?? fields.capacity); }
            if (fields.status) { updates.push('status = ?'); values.push(fields.status); }
            if (fields.odometer !== undefined) { updates.push('odometer = ?'); values.push(fields.odometer); }
            if (fields.region !== undefined) { updates.push('region = ?'); values.push(fields.region); }

            if (updates.length === 0) return res.json({ success: true });
            values.push(req.params.id);
            db.prepare(`UPDATE vehicles SET ${updates.join(', ')} WHERE id = ?`).run(...values);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    deleteVehicle: (req, res) => {
        try {
            db.prepare('DELETE FROM vehicles WHERE id = ?').run(req.params.id);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    // --- Drivers ---
    getAllDrivers: (req, res) => {
        try {
            res.json(WorkflowService.getDrivers());
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    createDriver: (req, res) => {
        try {
            const id = 'd' + Date.now();
            const { name, email, phone, licenseNumber, licenseExpiry, status, safetyScore } = req.body;
            db.prepare(`
                INSERT INTO drivers (id, name, email, phone, license_number, license_expiry, status, safety_score) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).run(id, name, email, phone ?? null, licenseNumber, licenseExpiry, status || 'On Duty', safetyScore ?? 100);
            res.status(201).json({ id, ...req.body });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    updateDriver: (req, res) => {
        try {
            const fields = req.body;
            const updates = [];
            const values = [];
            if (fields.name) { updates.push('name = ?'); values.push(fields.name); }
            if (fields.email) { updates.push('email = ?'); values.push(fields.email); }
            if (fields.phone !== undefined) { updates.push('phone = ?'); values.push(fields.phone); }
            if (fields.licenseNumber) { updates.push('license_number = ?'); values.push(fields.licenseNumber); }
            if (fields.licenseExpiry) { updates.push('license_expiry = ?'); values.push(fields.licenseExpiry); }
            if (fields.status) { updates.push('status = ?'); values.push(fields.status); }
            if (fields.safetyScore !== undefined) { updates.push('safety_score = ?'); values.push(fields.safetyScore); }
            if (updates.length === 0) return res.json({ success: true });
            values.push(req.params.id);
            db.prepare(`UPDATE drivers SET ${updates.join(', ')} WHERE id = ?`).run(...values);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    deleteDriver: (req, res) => {
        try {
            db.prepare('DELETE FROM drivers WHERE id = ?').run(req.params.id);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    // --- Trips ---
    getAllTrips: (req, res) => {
        try {
            res.json(WorkflowService.getTrips());
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    createTrip: (req, res) => {
        try {
            const trip = WorkflowService.createTrip(req.body);
            res.status(201).json(trip);
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    updateTrip: (req, res) => {
        try {
            const fields = req.body;
            const updates = [];
            const values = [];
            if (fields.origin) { updates.push('origin = ?'); values.push(fields.origin); }
            if (fields.destination) { updates.push('destination = ?'); values.push(fields.destination); }
            if (fields.cargoWeight !== undefined) { updates.push('cargo_weight = ?'); values.push(fields.cargoWeight); }
            if (fields.status) { updates.push('status = ?'); values.push(fields.status); }
            if (fields.estimatedFuelCost !== undefined) { updates.push('estimated_fuel_cost = ?'); values.push(fields.estimatedFuelCost); }
            if (updates.length === 0) return res.json({ success: true });
            values.push(req.params.id);
            db.prepare(`UPDATE trips SET ${updates.join(', ')} WHERE id = ?`).run(...values);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    dispatchTrip: (req, res) => {
        try {
            WorkflowService.dispatchTrip(req.params.id);
            res.json({ success: true });
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    completeTrip: (req, res) => {
        try {
            const { endOdometer } = req.body;
            WorkflowService.completeTrip(req.params.id, endOdometer);
            res.json({ success: true });
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    deleteTrip: (req, res) => {
        try {
            db.prepare('DELETE FROM trips WHERE id = ?').run(req.params.id);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    // --- Maintenance ---
    getMaintenance: (req, res) => {
        try {
            res.json(WorkflowService.getMaintenanceLogs());
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    addMaintenance: (req, res) => {
        try {
            const { vehicleId, type, cost, date, notes } = req.body;
            const log = WorkflowService.addMaintenance({ vehicleId, type, cost, date, notes });
            res.status(201).json(log);
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    completeMaintenance: (req, res) => {
        try {
            WorkflowService.completeMaintenance(req.params.id);
            res.json({ success: true });
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    // --- Fuel ---
    getFuel: (req, res) => {
        try {
            res.json(WorkflowService.getFuelEntries());
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    addFuel: (req, res) => {
        try {
            const log = WorkflowService.addFuelEntry(req.body);
            res.status(201).json(log);
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    // --- Expenses ---
    getExpenses: (req, res) => {
        try {
            res.json(WorkflowService.getExpenses());
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    addExpense: (req, res) => {
        try {
            const log = WorkflowService.addExpense(req.body);
            res.status(201).json(log);
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    updateExpense: (req, res) => {
        try {
            const fields = req.body;
            const updates = [];
            const values = [];
            if (fields.distance !== undefined) { updates.push('distance = ?'); values.push(fields.distance); }
            if (fields.fuelExpense !== undefined) { updates.push('fuel_expense = ?'); values.push(fields.fuelExpense); }
            if (fields.miscExpense !== undefined) { updates.push('misc_expense = ?'); values.push(fields.miscExpense); }
            if (fields.status) { updates.push('status = ?'); values.push(fields.status); }
            if (updates.length === 0) return res.json({ success: true });
            values.push(req.params.id);
            db.prepare(`UPDATE expenses SET ${updates.join(', ')} WHERE id = ?`).run(...values);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    },

    deleteExpense: (req, res) => {
        try {
            db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }
};
