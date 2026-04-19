const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { protect } = require('../middleware/auth');
const { verifyRole } = require('../middleware/rbac');
const { secureMiddleware } = require('../middleware/waf');
const { logAudit } = require('../middleware/audit');
const crypto = require('crypto');

// Apply WAF to all secure routes
router.use(secureMiddleware);

// 1. SPOOFING Defense: Secure Login with bcrypt, JWT expiry, and Rate Limiting (via WAF)
router.post('/login', logAudit('SECURE_LOGIN_ATTEMPT'), async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (user && (await bcrypt.compare(password, user.password))) {
      // MFA Simulation
      console.log(`[MFA SIMULATION] OTP sent to ${email}: ${Math.floor(100000 + Math.random() * 900000)}`);
      
      const token = jwt.sign(
        { id: user._id, role: user.role }, 
        process.env.JWT_SECRET, 
        { expiresIn: process.env.JWT_EXPIRY }
      );
      
      res.json({
        token,
        user: { _id: user._id, name: user.name, email: user.email, role: user.role }
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 2. TAMPERING Defense: Secure Borrow with validation and integrity hash
router.put('/borrow/:id', protect, logAudit('SECURE_BORROW_UPDATE'), async (req, res) => {
  try {
    const { dueDate } = req.body;
    
    // Validation
    const requestedDate = new Date(dueDate);
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30); // Max 30 days borrow
    
    if (requestedDate < new Date() || requestedDate > maxDate) {
      return res.status(400).json({ message: 'Invalid due date' });
    }

    // Integrity hash (HMAC)
    const integrityHash = crypto.createHmac('sha256', process.env.JWT_SECRET)
                                .update(`${req.params.id}-${dueDate}-${req.user._id}`)
                                .digest('hex');

    const book = await Book.findById(req.params.id);
    if (!book || book.available <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    book.available -= 1;
    await book.save();

    const borrowing = await Borrowing.create({
      userId: req.user._id,
      bookId: req.params.id,
      dueDate: requestedDate,
      integrityHash
    });
    
    res.json(borrowing);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 4. INFORMATION DISCLOSURE Defense: Secure Search with Sanitization
// mongoSanitize middleware handles NoSQLi. We also strip passwords.
router.post('/search', protect, logAudit('SECURE_SEARCH'), async (req, res) => {
  try {
    const { query } = req.body;
    // We only search specific fields safely
    const users = await User.find({ email: { $regex: query, $options: 'i' } }).select('-password -__v');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'An error occurred during search' }); // Generic error
  }
});

// 6. ELEVATION OF PRIVILEGE Defense: Secure Admin with proper RBAC
router.get('/admin/users', protect, verifyRole(['admin']), logAudit('SECURE_ADMIN_ACCESS'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 2.5 RETURN Book (Secure)
router.put('/return/:identifier', protect, logAudit('SECURE_RETURN'), async (req, res) => {
  try {
    const { identifier } = req.params;
    let borrowing;

    // 1. Try finding by ID first
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      borrowing = await Borrowing.findById(identifier);
    }

    // 2. If not found or not ID, try finding by Book Title for this user
    if (!borrowing) {
      const book = await Book.findOne({ title: { $regex: new RegExp(`^${identifier}$`, 'i') } });
      if (book) {
        borrowing = await Borrowing.findOne({ bookId: book._id, userId: req.user._id, status: 'borrowed' });
      }
    }
    
    if (!borrowing) return res.status(404).json({ message: 'Active borrowing record not found for this book' });
    
    // Ownership check (IDOR Defense)
    if (borrowing.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Security Breach: Unauthorized return attempt blocked.' });
    }

    if (borrowing.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Update borrowing
    borrowing.status = 'returned';
    borrowing.returnDate = new Date();
    await borrowing.save();

    // Increment book availability
    const bookRecord = await Book.findById(borrowing.bookId);
    if (bookRecord) {
      bookRecord.available += 1;
      await bookRecord.save();
    }

    res.json({ message: `Successfully returned: ${bookRecord?.title || 'Book'}`, borrowing });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 7. Get all borrowings for admin
router.get('/admin/borrowings', protect, verifyRole(['admin']), logAudit('SECURE_ADMIN_BORROWINGS_VIEW'), async (req, res) => {
  try {
    const borrowings = await Borrowing.find({})
      .populate('userId', 'name email')
      .populate('bookId', 'title isbn')
      .sort({ borrowDate: -1 });
    res.json(borrowings);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
