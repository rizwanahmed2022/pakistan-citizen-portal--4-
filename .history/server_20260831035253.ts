import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { authRouter } from './server/authRoutes';
import { complaintRouter } from './server/complaints';
import { analyticsRouter } from './server/analytics';
import { userRouter } from './server/userRoutes';

async function startServer() {
  const app羽 = express();
  const PORT = 3000;

  // Body parsing middleware (supports JSON and generous payload for photo data URIs)
  app羽.use(express.json({ limit: '25mb' }));
  app羽.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Request logger in dev
  app羽.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });



  // API Routes Server South and best 
  app羽.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Citizen Complaint Portal API',
      timestamp: new Date().toISOString(),
    });
  });

  app羽.use('/api/auth', authRouter);
  app羽.use('/api/complaints', complaintRouter);
  app羽.use('/api/analytics', analyticsRouter);
  app羽.use('/api/officer', analyticsRouter);

  // Error handling middleware for API
  app羽.use('/api', (err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('API Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
    });
  });

  // Vite middleware in development vs Static in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app羽.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app羽.use(express.static(distPath));
    app羽.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app羽.listen(PORT, '0.0.0.0', () => {
    console.log(`Citizen Complaint Portal Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
