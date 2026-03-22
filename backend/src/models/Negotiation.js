const mongoose = require('mongoose');

const negotiationSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  offeredPrice: { type: Number, required: true },
  counterOfferPrice: { type: Number },
  status: { 
    type: String, 
    enum: ["pending", "accepted", "rejected", "counter-offer", "expired"],
    default: "pending"
  },
  expiresAt: { type: Date }, // Set to 5 minutes after acceptance
  attemptNumber: { type: Number, default: 1 },
  floorPriceApplied: { type: Number },
  cooldownEndsAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Negotiation', negotiationSchema);
