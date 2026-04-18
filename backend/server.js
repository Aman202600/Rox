require('dotenv').config(); // ← MUST be line 1 — loads .env before any other module reads process.env
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { connectDB, sequelize } = require('./src/config/db');
require('./src/models/index'); // load all models + associations

const authRoutes  = require('./src/routes/auth');
const adminRoutes = require('./src/routes/admin');
const userRoutes  = require('./src/routes/user');
const ownerRoutes = require('./src/routes/owner');

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',  authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api',       userRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ success: true, message: 'API is running.' }));

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ── Global error handler ──────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── DB sync + Start ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await sequelize.sync({ alter: true });
  console.log('✅ Database synced.');
  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
})();
