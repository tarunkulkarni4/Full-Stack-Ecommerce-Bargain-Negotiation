const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    enum: ["Shoes", "Fashion", "Electronics", "Beauty", "Sports", "Home"],
    required: true
  },
  images: [{ type: String }], // Array of file paths
  actualPrice: { type: Number, required: true },
  negotiablePrice: { type: Number, required: true }, // Minimum price seller will accept
  isApproved: { type: Boolean, default: false }, // Admin approval
  isActive: { type: Boolean, default: true },
  totalOrders: { type: Number, default: 0 },
  // Negotiation engine fields
  negotiationWindow: {
    isEnabled: { type: Boolean, default: false },
    startHour: { type: Number, default: 0 },
    endHour: { type: Number, default: 23 }
  },
  dailyNegotiationCap: { type: Number, default: null },
  dailyNegotiationCount: { type: Number, default: 0 },
  dailyCapResetAt: { type: Date, default: null },
  categoryBasedCooldownHours: { type: Number, default: 24 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  averageRating: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
