const mongoose = require('mongoose');

const negotiationMetaSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  totalAttempts: { type: Number, default: 0 },
  lastAttemptAt: { type: Date },
  cooldownEndsAt: { type: Date },
  bestAcceptedPrice: { type: Number, default: null },
  progressiveFloor: { type: Number, default: null },
  isBlocked: { type: Boolean, default: false },
  blockReason: { type: String, default: '' }
});

negotiationMetaSchema.index({ customerId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('NegotiationMeta', negotiationMetaSchema);
