const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Borrowing = require('../models/Borrowing');
const AuditLog = require('../models/AuditLog');

router.use(protect);

// Get personal borrowings (active and history)
router.get('/my-borrowings', async (req, res) => {
  try {
    const borrowings = await Borrowing.find({ userId: req.user._id })
      .populate('bookId', 'title author category')
      .sort({ borrowDate: -1 });
    res.json(borrowings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get personal security/activity logs
router.get('/my-logs', async (req, res) => {
  try {
    // Find logs where email matches OR where userId matches
    const logs = await AuditLog.find({ 
      $or: [
        { userEmail: req.user.email },
        { userId: req.user._id }
      ]
    })
      .sort({ timestamp: -1 })
      .limit(30);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
