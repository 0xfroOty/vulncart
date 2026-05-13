/**
 * VulnCart Backend Server
 * ========================
 * Educational Penetration Testing Demo Application
 * 
 * WARNING: This application contains INTENTIONAL security vulnerabilities
 * for educational demonstration purposes ONLY.
 * DO NOT deploy this in production.
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// =============================================
// SECURITY MISCONFIGURATION: Overly permissive CORS
// SECURE: Should restrict origins to known domains only
// =============================================
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Debug-Mode']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// =============================================
// SECURITY MISCONFIGURATION: Morgan dev mode exposes stack info
// SECURE: Use 'combined' in production, never 'dev'
// =============================================
app.use(morgan('dev'));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// =============================================
// SENSITIVE DATA EXPOSURE: Public backup file
// SECURE: Never expose backup files or internal configs via HTTP
// =============================================
app.use('/backups', express.static(path.join(__dirname, 'backups')));

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const reviewRoutes = require('./routes/reviews');
const cartRoutes = require('./routes/cart');
const couponRoutes = require('./routes/coupons');
const uploadRoutes = require('./routes/upload');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/upload', uploadRoutes);

// =============================================
// SENSITIVE DATA EXPOSURE: Debug endpoint exposed
// SECURE: Remove all debug endpoints before deployment
// =============================================
app.get('/api/debug/config', (req, res) => {
  res.json({
    version: '2.1.4',
    environment: 'production',
    database: {
      type: 'SQLite',
      path: './database/vulncart.db',
      version: '3.41.0'
    },
    jwt: {
      secret: 'vulncart_secret_2024',  // [VULN] Hardcoded weak secret
      algorithm: 'HS256',
      expiry: '7d'
    },
    server: {
      node_version: process.version,
      platform: process.platform,
      uptime: process.uptime()
    },
    admin_email: 'admin@vulncart.com',
    payment_gateway: 'StripeTestMode',
    stripe_test_key: 'sk_test_4eC39HqLyjWDarjtT1zdp7dc'
  });
});

// =============================================
// SENSITIVE DATA EXPOSURE: System info endpoint
// SECURE: Never expose system/runtime details
// =============================================
app.get('/api/debug/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage(),
    env: process.env,  // [VULN] Exposes ALL environment variables
    uptime: process.uptime()
  });
});

// =============================================
// SECURITY MISCONFIGURATION: Verbose error handler
// SECURE: Return generic errors in production, log internally
// =============================================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: err.message,
    stack: err.stack,          // [VULN] Never expose stack traces
    query: err.query,          // [VULN] Never expose SQL queries
    code: err.code,
    errno: err.errno
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path,            // [VULN] Leaks internal routing info
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`VulnCart API running on http://localhost:${PORT}`);
  console.log(`Debug endpoint: http://localhost:${PORT}/api/debug/config`);
});

module.exports = app;
