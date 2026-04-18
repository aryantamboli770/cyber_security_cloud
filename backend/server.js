const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');

// Load env vars
dotenv.config({ path: '../.env' }); // Assuming .env is in root, but backend might have its own. Let's look for root.
dotenv.config();

// Connect DB
connectDB();

const app = express();

// Basic Middleware
app.use(express.json({ limit: '10kb' })); // Body parser with size limit
app.use(cors());

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/admin', require('./routes/admin'));

// Mount Secure and Vulnerable Routes (The Core Demo)
app.use('/api/vulnerable', require('./routes/vulnerable'));
app.use('/api/secure', require('./routes/secure'));

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(500).json({
    message: err.message || 'Internal Server Error',
    // Secure mode shouldn't send stack trace in production, but here we can just show generic
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
