const mongoose = require('mongoose');

const cryptoProofSchema = new mongoose.Schema({
  receiptData: { type: Object, required: true },
  signature: { type: String, required: true },
  publicKey: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now },
  verified: { type: Boolean, default: false }
});

module.exports = mongoose.model('CryptoProof', cryptoProofSchema);
