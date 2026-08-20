import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import sessionsRoutes from './routes/sessions';
import schedulesRoutes from './routes/schedules';
import gamesRoutes from './routes/games';
import requestsRoutes from './routes/requests';
import alertsRoutes from './routes/alerts';
import insightsRoutes from './routes/insights';
import demoRoutes from './routes/demo';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Request logging middleware
app.use((req, _res, next) => {
  console.log(`[API] ${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/gaming-sessions', sessionsRoutes);
app.use('/api/schedules', schedulesRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/permission-requests', requestsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/health-score', insightsRoutes);
app.use('/api/demo', demoRoutes);

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', product: 'FamilyGuard Backend API', timestamp: new Date().toISOString() });
});

// Catch-all 404 handler for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Global Error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`
  ======================================================
  🛡️  FamilyGuard Backend API Running
  ======================================================
  📍 Server URL: http://localhost:${PORT}
  🔑 Parent Demo: parent@familyguard.com / parent123
  👶 Child Demo:  child@familyguard.com / child123
  ======================================================
  `);
});
