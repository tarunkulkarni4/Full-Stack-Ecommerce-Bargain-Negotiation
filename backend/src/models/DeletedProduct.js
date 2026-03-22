const mongoose = require('mongoose');

const deletedProductSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  actualPrice: { type: Number, required: true },
  images: [{ type: String }],
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  
  deleteReason: { type: String, required: true },
  deletedAt: { type: Date, default: Date.now },
  originalCreatedAt: { type: Date }
});

module.exports = mongoose.model('DeletedProduct', deletedProductSchema);
