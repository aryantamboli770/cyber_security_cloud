const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const User = require('../models/User');
const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');
const jwt = require('jsonwebtoken');
const { logAudit } = require('../middleware/audit');
const { protect } = require('../middleware/auth');

// 1. SPOOFING: Vulnerable Login
router.post('/login', logAudit('VULNERABLE_LOGIN'), async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  
  if (user && (password === 'Password@123' || user.password === password)) {
      const token = jwt.sign({ id: user._id, role: user.role }, 'secret'); // Always use weak secret
      return res.json({ token, user });
  }
  
  res.status(401).json({ message: 'Invalid credentials' });
});

// 2. TAMPERING: Vulnerable Borrow
router.put('/borrow/:id', logAudit('VULNERABLE_BORROW'), async (req, res) => {
  try {
    const { dueDate } = req.body;
    // VULNERABILITY: User can pass ANY due date, even in the past, or manipulate other fields
    const book = await Book.findById(req.params.id);
    if (book && book.available > 0) {
      book.available -= 1;
      await book.save();
    } else if (book && book.available <= 0) {
       return res.status(400).json({ message: 'No copies left in this vulnerable demo!' });
    }

    // Try to get user from token if present, otherwise anonymous
    let userId = new mongoose.Types.ObjectId();
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        // VULNERABILITY: Vulnerable routes use the weak secret 'secret'
        const decoded = jwt.verify(authHeader.split(' ')[1], 'secret');
        userId = decoded.id;
      } catch (e) {}
    }

    const borrowing = await Borrowing.create({
      userId: userId,
      bookId: req.params.id,
      dueDate: new Date(dueDate)
    });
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

// 2.5 RETURN Book (Vulnerable - IDOR & Weak Search)
router.put('/return/:identifier', logAudit('VULNERABLE_RETURN'), async (req, res) => {
  try {
    const { identifier } = req.params;
    let borrowing;

    // 1. Try finding by ID
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      borrowing = await Borrowing.findById(identifier);
    }

    // 2. Weak search by book title (no user ownership check)
    if (!borrowing) {
      const book = await Book.findOne({ title: { $regex: new RegExp(`^${identifier}$`, 'i') } });
      if (book) {
        // VULNERABILITY: Just finds the FIRST active loan for this book, regardless of who owns it!
        borrowing = await Borrowing.findOne({ bookId: book._id, status: 'borrowed' });
      }
    }

    if (!borrowing) return res.status(404).json({ message: 'Borrowing record not found' });

    borrowing.status = 'returned';
    borrowing.returnDate = new Date();
    await borrowing.save();

    const bookRecord = await Book.findById(borrowing.bookId);
    if (bookRecord) {
      bookRecord.available += 1;
      await bookRecord.save();
    }
    res.json({ message: `Vulnerable Return Success: ${bookRecord?.title}`, borrowing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
