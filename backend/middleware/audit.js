const logger = require('../utils/logger');
const AuditLog = require('../models/AuditLog');

const logAudit = (action) => {
  return async (req, res, next) => {
    // Intercept response to get status code
    const originalSend = res.send;
    
    res.send = async function (data) {
      res.send = originalSend;
      
      const logEntry = {
        timestamp: new Date(),
        userId: req.user ? req.user._id : null,
        userEmail: req.user ? req.user.email : 'anonymous',
        ipAddress: req.ip || req.connection.remoteAddress,
        action: action,
        resource: req.originalUrl,
        method: req.method,
        statusCode: res.statusCode,
        details: req.body ? JSON.stringify(req.body).substring(0, 100) : ''
      };

      // Log to Winston
      logger.info(logEntry);

      // Save to MongoDB
      try {
        await AuditLog.create(logEntry);
      } catch (err) {
        console.error('Audit log save failed:', err);
      }
      
      return res.send(data);
    };
    
    next();
  };
};

module.exports = { logAudit };
