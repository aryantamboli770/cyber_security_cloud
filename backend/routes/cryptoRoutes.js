const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const CryptoProof = require('../models/CryptoProof');

// Any logged in user can store a proof of their borrowing
router.post('/store-proof', protect, async (req, res) => {
  try {
    const { receiptData, signature, publicKey } = req.body;
    const proof = await CryptoProof.create({
      receiptData,
      signature,
      publicKey,
      userId: req.user._id
    });
    res.json({ success: true, proofId: proof._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin can view all proofs
router.get('/proofs', protect, async (req, res) => {
  try {
    const proofs = await CryptoProof.find({}).sort({ timestamp: -1 });
    res.json(proofs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
