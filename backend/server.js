const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const pool = require('./config/database');

console.log('1. Loading environment variables...');
dotenv.config();

console.log('2. Creating express app...');
const app = express();

console.log('3. Setting up middleware...');
// Increase payload size limits for images
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174', 'http://localhost:5175'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

console.log('4. Setting up database middleware...');
app.use((req, res, next) => {
  req.db = pool;
  next();
});

console.log('5. Loading routes...');
try {
  app.use('/api/auth', require('./routes/auth'));
  console.log('   ✓ Auth routes loaded');
} catch (err) {
  console.error('   ✗ Error loading auth routes:', err.message);
}

try {
  app.use('/api/rides', require('./routes/rides'));
  console.log('   ✓ Rides routes loaded');
} catch (err) {
  console.error('   ✗ Error loading rides routes:', err.message);
}

try {
  app.use('/api/profile', require('./routes/profile'));
  console.log('   ✓ Profile routes loaded');
} catch (err) {
  console.error('   ✗ Error loading profile routes:', err.message);
}

console.log('6. Setting up health check...');
app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as time');
    res.json({ 
      status: 'ok', 
      database: 'connected',
      time: result.rows[0].time
    });
  } catch (error) {
    console.error('Health check error:', error.message);
    res.status(500).json({ 
      status: 'error', 
      database: 'disconnected',
      error: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

console.log('7. Starting server...');
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`\n✅ Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});

server.on('error', (err) => {
  console.error('Server error:', err);
});