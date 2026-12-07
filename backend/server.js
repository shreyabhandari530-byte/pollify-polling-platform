const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const db = require('./database/db');
const pollRoutes = require('./routes/pollRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Configure CORS for frontend-backend communication (dev origin + same-origin port)
const allowedOrigins = new Set([
  ...config.corsOrigin.split(',').map((origin) => origin.trim()),
  `http://localhost:${config.port}`,
  `http://127.0.0.1:${config.port}`,
]);
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (e.g., curl, Postman, server-to-server) or matching origins
      if (!origin || allowedOrigins.has(origin) || allowedOrigins.has('*')) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

// Health check verifying Express server and SQLite connectivity
app.get('/api/health', (_req, res) => {
  const row = db.prepare('SELECT 1 AS ok').get();
  res.json({
    success: true,
    status: 'ok',
    database: row?.ok === 1 ? 'connected' : 'error',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Mount API route modules
app.use('/api/polls', pollRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Handle unknown /api routes with JSON 404 before SPA fallback
app.use('/api', notFoundHandler);

// Serve built React frontend when available for a single combined localhost URL
const frontendDistDir = path.resolve(__dirname, '../frontend/dist');
if (fs.existsSync(path.join(frontendDistDir, 'index.html'))) {
  app.use(express.static(frontendDistDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(frontendDistDir, 'index.html'));
  });
}

// Handle remaining 404 & centralized errors
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Pollify API server running on http://localhost:${config.port}`);
  });
}

module.exports = app;
