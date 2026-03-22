const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  profileImage: { type: String, default: '' },
  uniqueLoginId: { type: String, unique: true, required: true },
  isApproved: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  verificationRequestedAt: Date,
  verificationStatus: {
    type: String,
    enum: ['none', 'requested', 'verified', 'rejected'],
    default: 'none'
  },
  // Business Info
  businessName: String,
  gstNumber: String,
  businessCategory: String,
  businessAddress: String,
  city: String,
  state: String,
  pincode: String,
  // Bank Details
  bankDetails: {
    accountHolder: String,
    bankName: String,
    accountNumber: String, // stored digits (masked on return or encrypted)
    ifscCode: String,
    accountType: { type: String, enum: ['Savings', 'Current'] }
  },
  totalEarnings: { type: Number, default: 0 },
  notifications: [{
    message: String,
    reason: String,
    date: { type: Date, default: Date.now },
    read: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Seller', sellerSchema);
