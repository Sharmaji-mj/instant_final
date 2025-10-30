// // server.js - Main Application Entry Point

// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const helmet = require('helmet');
// const morgan = require('morgan');
// const compression = require('compression');
// const rateLimit = require('express-rate-limit');
// const setupWebSocket = require('./websocket');

// // Import routes
// const authRoutes = require('./routes/auth');
// const vmRoutes = require('./routes/vm');
// const appRoutes = require('./routes/app');
// const adminRoutes = require('./routes/admin');
// const licenseRoutes = require('./routes/license');
// const chatRoutes = require('./routes/chat');

// // Import middleware
// const errorHandler = require('./middleware/errorHandler');
// const requestLogger = require('./middleware/requestLogger');

// // Initialize Express app
// const app = express();
// const PORT = process.env.PORT || 3000;

// // Trust proxy - important for rate limiting behind reverse proxies
// app.set('trust proxy', 1);

// // Security middleware
// app.use(helmet());

// // CORS configuration
// const corsOptions = {
//   origin: function (origin, callback) {
//     const allowedOrigins = process.env.ALLOWED_ORIGINS 
//       ? process.env.ALLOWED_ORIGINS.split(',')
//       : ['http://localhost:5500', 'http://localhost:3000', 'http://127.0.0.1:5500'];
    
//     // Allow requests with no origin (mobile apps, Postman, etc.)
//     if (!origin || allowedOrigins.indexOf(origin) !== -1) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   },
//   credentials: true,
//   optionsSuccessStatus: 200
// };

// app.use(cors(corsOptions));

// // Compression middleware
// app.use(compression());

// // Body parser middleware
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // Logging middleware
// if (process.env.NODE_ENV !== 'test') {
//   app.use(morgan('combined'));
// }
// app.use(requestLogger);

// // Rate limiting
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // Limit each IP to 100 requests per windowMs
//   message: 'Too many requests from this IP, please try again later.',
//   standardHeaders: true,
//   legacyHeaders: false,
// });

// const authLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 5, // Limit auth attempts
//   message: 'Too many authentication attempts, please try again later.',
//   skipSuccessfulRequests: true
// });

// // Apply rate limiters
// app.use('/api/', limiter);
// app.use('/api/signin', authLimiter);
// app.use('/api/signup', authLimiter);

// // Routes
// app.use('/api', authRoutes);
// app.use('/api', vmRoutes);
// app.use('/api', appRoutes);
// app.use('/api/admin', adminRoutes);
// app.use('/api', licenseRoutes);
// app.use('/api', chatRoutes);

// // Health check endpoint
// app.get('/api/health', (req, res) => {
// //   const { getStats } = require('../models/datastore');
//   const dataStore = require('./Backend/models/dataStore'); // if in Backend/models

//   res.json({ 
//     status: 'OK', 
//     timestamp: new Date().toISOString(),
//     environment: process.env.NODE_ENV || 'development',
//     version: '1.0.0',
//     stats: getStats()
//   });
// });

// // Root endpoint
// app.get('/', (req, res) => {
//   res.json({ 
//     message: 'VM Management API',
//     version: '1.0.0',
//     documentation: '/api/health'
//   });
// });

// // 404 handler
// app.use((req, res) => {
//   res.status(404).json({ 
//     error: 'Route not found',
//     path: req.path 
//   });
// });

// // Error handling middleware (must be last)
// app.use(errorHandler);

// // Graceful shutdown
// process.on('SIGTERM', () => {
//   console.log('SIGTERM signal received: closing HTTP server');
//   server.close(() => {
//     console.log('HTTP server closed');
//     process.exit(0);
//   });
// });

// // Start server
// const server = app.listen(PORT, '0.0.0.0', () => {
//   console.log('╔════════════════════════════════════════════════════════╗');
//   console.log('║     VM Management System - Backend API Server          ║');
//   console.log('╚════════════════════════════════════════════════════════╝');
//   console.log(`\n🚀 Server running on http://localhost:${PORT}`);
//   console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
//   console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
//   console.log('\n📦 Available API endpoints:');
//   console.log('   ┌─ Authentication');
//   console.log('   │  ├─ POST   /api/signup');
//   console.log('   │  └─ POST   /api/signin');
//   console.log('   ┌─ Virtual Machines');
//   console.log('   │  ├─ GET    /api/virtual-machines');
//   console.log('   │  ├─ POST   /api/vms');
//   console.log('   │  ├─ GET    /api/vms/:id');
//   console.log('   │  ├─ PUT    /api/vms/:id');
//   console.log('   │  └─ DELETE /api/vms/:id');
//   console.log('   ┌─ App Store');
//   console.log('   │  ├─ GET    /api/apps');
//   console.log('   │  └─ POST   /api/deploy');
//   console.log('   ┌─ Admin (requires admin-token)');
//   console.log('   │  ├─ GET    /api/admin/all-vms');
//   console.log('   │  ├─ PUT    /api/admin/update-vm');
//   console.log('   │  ├─ PUT    /api/admin/vm-status');
//   console.log('   │  ├─ DELETE /api/admin/delete-vm');
//   console.log('   │  └─ GET    /api/admin/get-users');
//   console.log('   ┌─ Chat & AI');
//   console.log('   │  ├─ POST   /api/chat');
//   console.log('   │  ├─ POST   /api/log-request');
//   console.log('   │  ├─ GET    /api/get-user-requests');
//   console.log('   │  └─ POST   /api/deploy-from-request');
//   console.log('   └─ License Management');
//   console.log('      ├─ GET    /api/account-status');
//   console.log('      ├─ GET    /api/license-requirements');
//   console.log('      ├─ GET    /api/subscriptions');
//   console.log('      └─ POST   /api/activate-license');
//   console.log('\n✅ Server is ready to accept connections\n');
// });
// setupWebSocket(server);
// module.exports = app;



// server.js - Main Application Entry Point

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const setupWebSocket = require('./websocket');

// Import routes
const authRoutes = require('./routes/auth');
const vmRoutes = require('./routes/vm');
const appRoutes = require('./routes/app');
const adminRoutes = require('./routes/admin');
const licenseRoutes = require('./routes/license');
const chatRoutes = require('./routes/chat');
const costsRoutes = require('./routes/costs');
const notificationRoutes = require('./routes/notifications');
const awsRoutes = require('./routes/aws');




// Import middleware
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3002;

// Trust proxy - important for rate limiting behind reverse proxies
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration - Allow all origins (Development)
app.use(cors());

// Compression middleware
app.use(compression());

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}
app.use(requestLogger);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Limit auth attempts
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true
});

// Apply rate limiters
app.use('/api/', limiter);
app.use('/api/signin', authLimiter);
app.use('/api/signup', authLimiter);

// Routes
app.use('/api', authRoutes);
app.use('/api', vmRoutes);
app.use('/api', appRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', costsRoutes);
app.use('/api', notificationRoutes);
app.use('/api', chatRoutes);
app.use('/api', licenseRoutes);
app.use('/api/aws', awsRoutes);


// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    database: 'PostgreSQL'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'VM Management API',
    version: '1.0.0',
    documentation: '/api/health'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path 
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Initialize database and load subscriptions on startup
const dataStore = require('./models/datastore');
const pool = require('./config/database');

// Initialize database tables
async function initializeDatabase() {
  try {
    // Create user_subscriptions table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_subscriptions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(20) UNIQUE NOT NULL,
        subscription_type VARCHAR(50) DEFAULT 'free',
        status VARCHAR(50) DEFAULT 'active',
        start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        end_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create users table if not exists (without foreign key constraint)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(20) UNIQUE NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create virtual_machines table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS virtual_machines (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        user_id VARCHAR(20) NOT NULL,
        status VARCHAR(50) DEFAULT 'stopped',
        cpu INTEGER DEFAULT 1,
        ram INTEGER DEFAULT 1024,
        storage INTEGER DEFAULT 10,
        os VARCHAR(100),
        ip_address VARCHAR(50),
        apps TEXT DEFAULT '[]',
        cost_hourly DECIMAL(10,4) DEFAULT 0.05,
        instance_type VARCHAR(50) DEFAULT 't3.large',
        region VARCHAR(50) DEFAULT 'eu-central-1',
        size VARCHAR(20) DEFAULT 'small',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create chat_history table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(20) NOT NULL,
        user_message TEXT NOT NULL,
        ai_response TEXT NOT NULL,
        instance_id VARCHAR(50),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Database tables initialized');
    
    // Load existing subscriptions
    await dataStore.loadSubscriptionsFromDB();
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  }
}

initializeDatabase();

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║     VM Management System - Backend API Server          ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log('\n📦 Available API endpoints:');
  console.log('   ┌─ Authentication');
  console.log('   │  ├─ POST   /api/signup');
  console.log('   │  └─ POST   /api/signin');
  console.log('   ┌─ Virtual Machines');
  console.log('   │  ├─ GET    /api/virtual-machines');
  console.log('   │  ├─ POST   /api/vms');
  console.log('   │  ├─ GET    /api/vms/:id');
  console.log('   │  ├─ PUT    /api/vms/:id');
  console.log('   │  └─ DELETE /api/vms/:id');
  console.log('   ┌─ App Store');
  console.log('   │  ├─ GET    /api/apps');
  console.log('   │  └─ POST   /api/deploy');
  console.log('   ┌─ Admin (requires admin-token)');
  console.log('   │  ├─ GET    /api/admin/all-vms');
  console.log('   │  ├─ PUT    /api/admin/update-vm');
  console.log('   │  ├─ PUT    /api/admin/vm-status');
  console.log('   │  ├─ DELETE /api/admin/delete-vm');
  console.log('   │  └─ GET    /api/admin/get-users');
  console.log('   ┌─ Chat & AI');
  console.log('   │  ├─ POST   /api/chat');
  console.log('   │  ├─ POST   /api/log-request');
  console.log('   │  ├─ GET    /api/get-user-requests');
  console.log('   │  └─ POST   /api/deploy-from-request');
  console.log('   └─ License Management');
  console.log('      ├─ GET    /api/account-status');
  console.log('      ├─ GET    /api/license-requirements');
  console.log('      ├─ GET    /api/subscriptions');
  console.log('      └─ POST   /api/activate-license');
  console.log('\n✅ Server is ready to accept connections\n');
});

// Setup WebSocket
setupWebSocket(server);

// Auto-sync with AWS every 2 minutes
setInterval(async () => {
  try {
    const response = await fetch('http://localhost:3002/api/aws/sync-status', { method: 'POST' });
    if (response.ok) {
      const result = await response.json();
      if (result.syncedCount > 0) {
        console.log(`🔄 Auto-sync: Updated ${result.syncedCount} instances`);
      }
    }
  } catch (error) {
    console.log('Auto-sync failed:', error.message);
  }
}, 2 * 60 * 1000);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;