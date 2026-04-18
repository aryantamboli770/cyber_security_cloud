const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userEmail: { type: String },
  ipAddress: { type: String },
  action: { type: String, required: true },
  resource: { type: String },
  statusCode: { type: Number },
  details: { type: mongoose.Schema.Types.Mixed }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
