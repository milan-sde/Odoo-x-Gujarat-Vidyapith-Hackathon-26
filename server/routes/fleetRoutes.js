import express from 'express';
import { FleetController } from '../controllers/fleetController.js';
import { authenticateToken } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';

const router = express.Router();

// Apply auth to all fleet routes
router.use(authenticateToken);

// --- Vehicles ---
router.get('/vehicles', authorize('vehicles', 'READ'), FleetController.getAllVehicles);
router.post('/vehicles', authorize('vehicles', 'CREATE'), FleetController.createVehicle);
router.patch('/vehicles/:id', authorize('vehicles', 'UPDATE'), FleetController.updateVehicle);
router.delete('/vehicles/:id', authorize('vehicles', 'DELETE'), FleetController.deleteVehicle);

// --- Drivers ---
router.get('/drivers', authorize('drivers', 'READ'), FleetController.getAllDrivers);
router.post('/drivers', authorize('drivers', 'CREATE'), FleetController.createDriver);
router.patch('/drivers/:id', authorize('drivers', 'UPDATE'), FleetController.updateDriver);
router.delete('/drivers/:id', authorize('drivers', 'DELETE'), FleetController.deleteDriver);

// --- Trips ---
router.get('/trips', authorize('trips', 'READ'), FleetController.getAllTrips);
router.post('/trips', authorize('trips', 'CREATE'), FleetController.createTrip);
router.patch('/trips/:id', authorize('trips', 'UPDATE'), FleetController.updateTrip);
router.patch('/trips/:id/dispatch', authorize('trips', 'UPDATE'), FleetController.dispatchTrip);
router.patch('/trips/:id/complete', authorize('trips', 'UPDATE'), FleetController.completeTrip);
router.delete('/trips/:id', authorize('trips', 'DELETE'), FleetController.deleteTrip);

// --- Maintenance ---
router.get('/maintenance', authorize('maintenance', 'READ'), FleetController.getMaintenance);
router.post('/maintenance', authorize('maintenance', 'CREATE'), FleetController.addMaintenance);
router.patch('/maintenance/:id/complete', authorize('maintenance', 'UPDATE'), FleetController.completeMaintenance);

// --- Fuel ---
router.get('/fuel', authorize('fuel', 'READ'), FleetController.getFuel);
router.post('/fuel', authorize('fuel', 'CREATE'), FleetController.addFuel);

// --- Expenses ---
router.get('/expenses', authorize('expenses', 'READ'), FleetController.getExpenses);
router.post('/expenses', authorize('expenses', 'CREATE'), FleetController.addExpense);
router.patch('/expenses/:id', authorize('expenses', 'UPDATE'), FleetController.updateExpense);
router.delete('/expenses/:id', authorize('expenses', 'DELETE'), FleetController.deleteExpense);

export default router;
