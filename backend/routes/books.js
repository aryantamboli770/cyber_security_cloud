const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const { protect } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    // BAIT: Hidden debug parameter for Arjun discovery tool
    if (req.query.debug === 'true') {
      console.log(`[DEBUG] Internal Books Query: ${JSON.stringify(req.query)}`);
      return res.json({ status: 'debug_mode', config: { db: 'connected', version: '1.0.4' }, data: await Book.find({}) });
    }
    const books = await Book.find({});
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
