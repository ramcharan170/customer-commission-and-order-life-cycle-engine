import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

// 1. Security HTTP headers
app.use(helmet());

// 2. Allow requests from the frontend origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// 3. Parse incoming JSON request bodies
app.use(express.json());

// 4. Health check endpoint to verify the server is running
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'commission-engine-backend',
    phase: 'phase-1',
    timestamp: new Date().toISOString(),
  });
});

// 5. Fallback 404 & centralized error handlers (must come after routes)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
