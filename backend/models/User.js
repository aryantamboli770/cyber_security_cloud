const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'librarian', 'student', 'guest'], default: 'student' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Hash password before saving, ONLY IF it is modified.
// NOTE: For the "Spoofing" vulnerable demo, we might bypass this, but for the secure flow it's used.
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  // In secure mode, we will explicitly hash in the controller or use this hook.
  // We'll let the controller decide to show the difference between vulnerable and secure.
  next();
});

module.exports = mongoose.model('User', userSchema);
