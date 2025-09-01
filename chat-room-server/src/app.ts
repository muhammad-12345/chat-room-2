import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import authRoutes from './routes/auth.route.js';

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: (process.env.CORS_ORIGINS?.split(',') ?? ['http://localhost:5173']),
  credentials: true
}));
app.use(morgan('dev'));

// Health check endpoint
app.get('/health', (_req, res) => res.json({ 
  ok: true, 
  ts: Date.now(),
  message: 'Chat Room Server is running!',
  version: '1.0.0'
}));

// API routes
app.use('/api/auth', authRoutes);

// 404 handler
app.use('*', (_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Global error handler:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

export default app;
