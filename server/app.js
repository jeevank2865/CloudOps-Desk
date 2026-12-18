import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok', service: 'CloudOps Desk API', timestamp: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
