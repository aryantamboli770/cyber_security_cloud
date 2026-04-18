const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const path = require('path');

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '../../.env') });

const User     = require('../models/User');
const Book     = require('../models/Book');
const AuditLog = require('../models/AuditLog');
const Borrowing= require('../models/Borrowing');
const connectDB= require('../config/db');

const BOOKS = [
  { title: 'Clean Code',                author: 'Robert C. Martin',     category: 'CS',         isbn: 'ISBN-001', quantity: 5, available: 5 },
  { title: 'The Pragmatic Programmer',  author: 'Andrew Hunt',           category: 'CS',         isbn: 'ISBN-002', quantity: 4, available: 4 },
  { title: 'Introduction to Algorithms',author: 'Cormen et al.',         category: 'CS',         isbn: 'ISBN-003', quantity: 3, available: 3 },
  { title: 'Design Patterns',           author: 'Gang of Four',          category: 'CS',         isbn: 'ISBN-004', quantity: 2, available: 2 },
  { title: 'Computer Networks',         author: 'Andrew S. Tanenbaum',   category: 'CS',         isbn: 'ISBN-005', quantity: 4, available: 4 },
  { title: 'Discrete Mathematics',      author: 'Kenneth H. Rosen',      category: 'Math',       isbn: 'ISBN-006', quantity: 5, available: 5 },
  { title: 'Calculus: Early Transcendentals', author: 'James Stewart',   category: 'Math',       isbn: 'ISBN-007', quantity: 3, available: 3 },
  { title: 'Linear Algebra Done Right', author: 'Sheldon Axler',         category: 'Math',       isbn: 'ISBN-008', quantity: 2, available: 2 },
  { title: 'Probability Theory',        author: 'E.T. Jaynes',           category: 'Math',       isbn: 'ISBN-009', quantity: 3, available: 3 },
  { title: 'A Brief History of Time',   author: 'Stephen Hawking',       category: 'Science',    isbn: 'ISBN-010', quantity: 6, available: 6 },
  { title: 'The Gene',                  author: 'Siddhartha Mukherjee',  category: 'Science',    isbn: 'ISBN-011', quantity: 4, available: 4 },
  { title: 'Cosmos',                    author: 'Carl Sagan',            category: 'Science',    isbn: 'ISBN-012', quantity: 5, available: 5 },
  { title: 'The Selfish Gene',          author: 'Richard Dawkins',       category: 'Science',    isbn: 'ISBN-013', quantity: 3, available: 3 },
  { title: '1984',                      author: 'George Orwell',         category: 'Literature', isbn: 'ISBN-014', quantity: 7, available: 7 },
  { title: 'To Kill a Mockingbird',     author: 'Harper Lee',            category: 'Literature', isbn: 'ISBN-015', quantity: 5, available: 5 },
  { title: 'The Great Gatsby',          author: 'F. Scott Fitzgerald',   category: 'Literature', isbn: 'ISBN-016', quantity: 4, available: 4 },
  { title: 'Crime and Punishment',      author: 'Fyodor Dostoevsky',     category: 'Literature', isbn: 'ISBN-017', quantity: 3, available: 3 },
  { title: 'Sapiens',                   author: 'Yuval Noah Harari',     category: 'History',    isbn: 'ISBN-018', quantity: 6, available: 6 },
  { title: 'Guns, Germs, and Steel',    author: 'Jared Diamond',         category: 'History',    isbn: 'ISBN-019', quantity: 4, available: 4 },
  { title: 'The Art of War',            author: 'Sun Tzu',               category: 'History',    isbn: 'ISBN-020', quantity: 8, available: 8 },
];

const seedDB = async () => {
  try {
    await connectDB();
    console.log('[*] Clearing existing data...');
    await Promise.all([
      User.deleteMany(),
      Book.deleteMany(),
      AuditLog.deleteMany(),
      Borrowing.deleteMany(),
    ]);

    console.log('[*] Seeding users...');
    const salt = await bcrypt.genSalt(12);

    // Properly hashed accounts (for secure login demo)
    await User.create([
      { name: 'Admin User',      email: 'admin@olms.com',     password: await bcrypt.hash('Admin@123', salt), role: 'admin'     },
      { name: 'Librarian User',  email: 'librarian@olms.com', password: await bcrypt.hash('Lib@456',   salt), role: 'librarian' },
      { name: 'Student User',    email: 'student@olms.com',   password: await bcrypt.hash('Stu@789',   salt), role: 'student'   },
    ]);

    // ⚠️ INTENTIONALLY PLAIN-TEXT password for the SPOOFING vulnerability demo
    await User.create({
      name: 'Victim Student',
      email: 'victim@olms.com',
      password: 'Password@123',  // Plain text — demonstrates vulnerability
      role: 'student',
    });

    console.log('[*] Seeding 20 books...');
    await Book.insertMany(BOOKS);

    console.log('\n✅ Database seeded successfully!');
    console.log('   Users created:');
    console.log('   • admin@olms.com      / Admin@123  (hashed)');
    console.log('   • librarian@olms.com  / Lib@456    (hashed)');
    console.log('   • student@olms.com    / Stu@789    (hashed)');
    console.log('   • victim@olms.com     / Password@123  ⚠️  PLAIN TEXT (spoofing demo)');
    console.log(`   Books created: ${BOOKS.length}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedDB();
