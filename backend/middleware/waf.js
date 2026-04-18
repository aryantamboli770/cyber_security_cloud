const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

// Rate limiting (Denial of Service defense)
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

// Middleware array for secure routes
const secureMiddleware = [
  apiLimiter,
  mongoSanitize(), // Prevent NoSQL injection
  xss(), // Prevent XSS
];

module.exports = { apiLimiter, secureMiddleware };
