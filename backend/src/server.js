const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });
// Fallback: also load from backend/.env if root .env not present
if (!process.env.JWT_SECRET) {
  dotenv.config({ path: path.join(__dirname, '../.env') });
}

const connectDB = require('./config/db');

const createApp = () => {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

  // Database connection
  connectDB().catch((error) => {
    console.warn('[Server] Database initialization skipped:', error.message);
  });

  // Middlewares
  app.use(helmet({
    contentSecurityPolicy: false, // Allow React app to load inline scripts
  }));

  // Configure CORS middleware to accept requests from localhost, Vercel frontend, or custom FRONTEND_ORIGIN
  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:5000',
        process.env.FRONTEND_ORIGIN
      ].filter(Boolean);

      // Check if origin matches allowed list or is any vercel.app domain
      if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app') || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(null, true); // Fallback: allow all origins to prevent CORS errors on deployed frontends
    },
    credentials: true,
  }));

  app.use(express.json());

  // API Routes
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/complaints', require('./routes/complaintRoutes'));
  app.use('/api/chat', require('./routes/chatRoutes'));
  app.use('/api/feedback', require('./routes/feedbackRoutes'));
  app.use('/api/admin', require('./routes/adminRoutes'));

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'UP',
      mode: isProduction ? 'production' : 'development',
      message: 'ResolvX Complaint Management System API is running',
    });
  });

  // ─── PRODUCTION: Serve React build ──────────────────────────────────────────
  if (isProduction) {
    const buildPath = path.join(__dirname, '../public');

    // Serve static files from React build
    app.use(express.static(buildPath));

    // Handle React Router — return index.html for all non-API routes
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ message: 'API route not found' });
      }
      res.sendFile(path.join(buildPath, 'index.html'));
    });

    console.log(`[Server] Production mode: serving React build from ${buildPath}`);
  }

  // Global Error Handler
  app.use((err, req, res, next) => {
    console.error('[Unhandled Error]', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  });

  return app;
};

const app = createApp();

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`[Server] ResolvX Express server running on http://localhost:${PORT}`);
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL === '1') {
      console.log(`[Server] Full app available at http://localhost:${PORT}`);
    } else {
      console.log(`[Server] API available at http://localhost:${PORT}/api`);
      console.log(`[Server] Frontend runs separately at http://localhost:3000`);
    }
  });
}

module.exports = app;
