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

      // EXTRA: If it's a login and successful, try to capture email from response
      if (action.includes('LOGIN') && res.statusCode === 200) {
        try {
          const body = JSON.parse(data);
          if (body.user && body.user.email) {
            logEntry.userEmail = body.user.email;
            logEntry.userId = body.user._id;
          }
        } catch (e) {}
      }

      // Log to Winston
      logger.info(logEntry);

      // Save to MongoDB
      try {
        // Try to get user from token if present, otherwise anonymous
        if (!logEntry.userId) {
          const authHeader = req.headers.authorization;
          if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
              const token = authHeader.split(' ')[1];
              // Try BOTH secrets to capture identity regardless of mode
              let decoded;
              try {
                decoded = jwt.verify(token, process.env.JWT_SECRET);
              } catch (e) {
                decoded = jwt.verify(token, 'secret');
              }
              if (decoded) logEntry.userId = decoded.id;
            } catch (e) {}
          }
        }
        await AuditLog.create(logEntry);
      } catch (err) {
        console.error('Audit log save failed:', err);
      }
      
      return originalSend.call(this, data);
    };
    
    next();
  };
};

module.exports = { logAudit };
