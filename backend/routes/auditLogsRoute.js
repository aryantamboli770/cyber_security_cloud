const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { verifyRole } = require('../middleware/rbac');
const AuditLog = require('../models/AuditLog');

router.use(protect);
router.use(verifyRole(['admin']));

router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await AuditLog.find({}).sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
