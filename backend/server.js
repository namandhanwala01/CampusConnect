// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { connectDB, getConnectionStatus } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const opportunityRoutes = require('./routes/opportunityRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// ─── Security Middleware ─────────────────────────────────────────────────────
app.use(helmet());

// Allow multiple origins: local dev + any Vercel deployment
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map(o => o.trim()) : []),
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g., curl, Postman, same-origin)
    if (!origin) return callback(null, true);
    // Allow any vercel.app domain for the project
    if (origin.endsWith('.vercel.app') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
});

// ─── General Middleware ──────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// ─── Serverless DB Bootstrap (Vercel only) ───────────────────────────────────
// On Vercel, connectDB() is never called by startServer(), so we lazily
// connect on the first incoming request instead.
if (process.env.VERCEL) {
  let dbReady = false;
  app.use(async (req, res, next) => {
    if (!dbReady) {
      await connectDB();
      dbReady = true;
    }
    next();
  });
}

// ─── Health / Status Route ───────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const dbStatus = getConnectionStatus();
  res.json({
    success: true,
    message: 'CampusConnect API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development',
  });
});

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ─── Root Route ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🎓 CampusConnect API',
    version: '1.0.0',
    docs: '/api/health',
  });
});

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Attempt DB connection (non-fatal if it fails)
  await connectDB();

  app.listen(PORT, () => {
    console.log('\n' + '═'.repeat(55));
    console.log('  🎓 CampusConnect API Server');
    console.log('═'.repeat(55));
    console.log(`  🚀 Running at: http://localhost:${PORT}`);
    console.log(`  🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  💊 Health check: http://localhost:${PORT}/api/health`);
    console.log('═'.repeat(55));

    const dbStatus = getConnectionStatus();
    if (!dbStatus.isConnected) {
      console.log('\n  ⚠️  DATABASE: Not connected');
      console.log('  ➡️  To connect: add MONGODB_URI to backend/.env');
    } else {
      console.log(`\n  ✅ DATABASE: Connected (${dbStatus.host})`);
    }
    console.log('');
  });
};

// In a normal Node.js environment, start the server.
// On Vercel (serverless), app.listen() is a no-op — DB is connected lazily above.
if (!process.env.VERCEL) {
  startServer();
}

module.exports = app;
