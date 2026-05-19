const express   = require('express');
const dotenv    = require('dotenv');
const cors      = require('cors');
const path      = require('path');

dotenv.config();

const app = express();

// middleware
app.use(cors({
  origin: '*',
  credentials: false,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve admin panel static files
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// api routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/menu',         require('./routes/menu'));

// health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🍽️ Aurum API is running',
    endpoints: {
      auth:         '/api/auth/login',
      reservations: '/api/reservations',
      menu:         '/api/menu',
      admin:        '/admin',
    },
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Aurum Server running on http://localhost:${PORT}`);
  console.log(`📋 Admin Panel:  http://localhost:${PORT}/admin`);
  console.log(`📡 API Base:     http://localhost:${PORT}/api\n`);
});