const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true }, // Keeping for compatibility, but moving to addresses
  profileImage: { type: String, default: '' },
  addresses: [{
    label: { type: String, enum: ['Home', 'Work', 'Other'] },
    fullAddress: String,
    city: String,
    state: String,
    pincode: String,
    phone: String,
    isDefault: { type: Boolean, default: false }
  }],
  // Negotiation engine trust fields
  trustScore: { type: Number, default: 100 },
  abandonedDeals: { type: Number, default: 0 },
  totalOrdersPlaced: { type: Number, default: 0 },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
