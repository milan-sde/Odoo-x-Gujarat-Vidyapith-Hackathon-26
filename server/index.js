import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb } from './db/index.js';
import authRoutes from './routes/authRoutes.js';
import fleetRoutes from './routes/fleetRoutes.js';

dotenv.config();

// Initialize Database
initDb();

const app = express();
app.use(cors({
    origin: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-User-Id', 'X-User-Role'],
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Routes
app.use('/api', authRoutes);
app.use('/api', fleetRoutes);

// Health Check
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.listen(PORT, () => {
    console.log(`🚀 FleetFlow Enterprise Backend running on http://localhost:${PORT}`);
});
