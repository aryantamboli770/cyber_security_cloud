const express = require('express');
const http = require('http');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { initWebSocket } = require('./websocket');
const attackDetector = require('./middleware/attackDetector');

// Load env vars
dotenv.config();

// Connect DB
connectDB();

const app = express();

// Security Headers
app.use(helmet());

// Basic Middleware
app.use(express.json({ limit: '10kb' }));
app.use(cors({ origin: '*' }));
app.disable('x-powered-by'); // Secure default
app.use((req, res, next) => {
  // VULNERABILITY: In vulnerable mode (or just for demo), we expose the server type
  if (process.env.NODE_ENV === 'development') {
    res.setHeader('X-Powered-By', 'Express/4.17.1');
    res.setHeader('X-System-Debug', 'Enabled');
  }
  next();
});

// BAIT: Hidden route for Gobuster to find
app.get('/robots.txt', (req, res) => res.send('User-agent: *\nDisallow: /api/admin\nDisallow: /backup'));
app.get('/backup', (req, res) => res.status(403).json({ message: 'Directory listing denied. Try /backup/config.old' }));
app.get('/backup/config.old', (req, res) => res.send('DB_PASSWORD=demo_password_123\nSECRET=old_secret_key'));

// Attack Detection middleware — observes every request and emits WebSocket events
app.use(attackDetector);

// Core Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/cloud', require('./routes/cloudMetrics'));
app.use('/health', require('./routes/healthRoute'));

// STRIDE Security Demo Routes
app.use('/api/vulnerable', require('./routes/vulnerable'));
app.use('/api/secure', require('./routes/secure'));

// New Feature Routes
app.use('/api/crypto', require('./routes/cryptoRoutes'));
app.use('/api/student', require('./routes/student.js'));

// Global Error Handler
app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

// Create HTTP server and initialize WebSocket on the SAME port
const server = http.createServer(app);
initWebSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
