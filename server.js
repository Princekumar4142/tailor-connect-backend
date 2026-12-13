require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const tailorRoutes = require('./routes/tailors');
const orderRoutes = require('./routes/orders');
const fabricRoutes = require('./routes/fabrics');
const appointmentRoutes = require('./routes/appointments');
const corporateRoutes = require('./routes/corporate');
const measurementRoutes = require('./routes/measurements');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/uploads');
const paymentRoutes = require('./routes/payments');
const User = require('./models/User');

const app = express();

let adminChecked = false;
const ensureAdminExists = async () => {
  if (adminChecked) return;
  try {
    const exists = await User.exists({ role: 'admin' });
    if (!exists) {
      await User.create({
        name: 'Platform Admin',
        email: 'admin@demo.com',
        password: 'password123',
        role: 'admin',
        phone: '6201670460',
        address: { city: 'Patna', state: 'Bihar' },
      });
    }
    adminChecked = true;
  } catch (err) {
    // non-fatal during startup
  }
};

// Middleware: ensure MongoDB is connected
app.use(async (req, res, next) => {
  try {
    await connectDB();
    await ensureAdminExists();
  } catch (err) {
    console.error('Database connection middleware error:', err);
  }
  next();
});

// CORS: allow credentials & dynamic origin matching
app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// Health check and root route
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Tailor Connect API is active',
    version: '1.0.0',
    documentation: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status: 'ok',
    message: 'Tailor Connect / ThreadCraft API is running',
    dbConnected: mongoose.connection.readyState === 1,
    dbName: mongoose.connection.name || null,
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tailors', tailorRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/fabrics', fabricRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/corporate', corporateRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/payments', paymentRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack || err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Start listener for local development
const PORT = process.env.PORT || 5000;
if (require.main === module || !process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
