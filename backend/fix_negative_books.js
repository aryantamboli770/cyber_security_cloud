const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Book = require('./models/Book');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkNegativeBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[*] Connected to DB');

    const books = await Book.find({ available: { $lt: 0 } });
    console.log(`[*] Found ${books.length} books with negative availability:`);
    books.forEach(b => {
      console.log(`    - ID: ${b._id} | Title: ${b.title} | Available: ${b.available} | Total: ${b.quantity}`);
    });

    if (books.length > 0) {
      console.log('[*] Fixing negative availability...');
      await Book.updateMany({ available: { $lt: 0 } }, { available: 0 });
      console.log('[+] Fixed!');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
};

checkNegativeBooks();
