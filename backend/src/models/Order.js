const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  negotiationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Negotiation' },
  finalPrice: { type: Number, required: true },
  mrpPrice: { type: Number },
  earnedAmount: { type: Number },
  paymentMethod: { 
    type: String, 
    enum: ["COD", "Online"],
    required: true
  },
  orderStatus: { 
    type: String, 
    enum: ["placed", "processing", "shipped", "delivered", "cancelled"],
    default: "placed"
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending"
  },
  stripeSessionId: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
