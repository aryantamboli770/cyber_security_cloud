const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');
const jwt = require('jsonwebtoken');

// 1. SPOOFING: Vulnerable Login (No bcrypt check, plain text assumed or weak check, no rate limit)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  // VULNERABILITY: Directly finding by email and password without hashing (or weak comparison)
  // For demo, we just check if a user exists with this email and password matches exactly what is in DB
  const user = await User.findOne({ email });
  
  if (user && password === 'Password@123') { // Hardcoded bypass or plain text comparison
      const token = jwt.sign({ id: user._id, role: user.role }, 'secret'); // Weak secret, no expiry
      return res.json({ token, user });
  } else if (user && user.password === password) {
      // Plain text check (assumes vulnerable DB state)
      const token = jwt.sign({ id: user._id, role: user.role }, 'secret');
      return res.json({ token, user });
  }
  
  res.status(401).json({ message: 'Invalid credentials' });
});

// 2. TAMPERING: Vulnerable Borrow (No validation on due date, no integrity check)
router.put('/borrow/:id', async (req, res) => {
  try {
    const { dueDate } = req.body;
    // VULNERABILITY: User can pass ANY due date, even in the past, or manipulate other fields
    const borrowing = await Borrowing.findByIdAndUpdate(
      req.params.id, 
      { dueDate: new Date(dueDate) },
      { new: true }
    );
    res.json(borrowing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. INFORMATION DISCLOSURE: Vulnerable Search (NoSQL Injection & Verbose Errors)
router.post('/search', async (req, res) => {
  try {
    const { query } = req.body;
    // VULNERABILITY: NoSQL Injection if query is an object like {"$gt": ""}
    const users = await User.find(query);
    res.json(users); // VULNERABILITY: Returning full user objects including password hashes
  } catch (err) {
    // VULNERABILITY: Verbose error message exposing stack/internals
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// 6. ELEVATION OF PRIVILEGE: Vulnerable Admin (No role check)
router.get('/admin/users', async (req, res) => {
  try {
    // VULNERABILITY: Any user who reaches this endpoint can get all users (no verifyRole middleware)
    const users = await User.find({});
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
