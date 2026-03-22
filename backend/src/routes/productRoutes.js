const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { uploadMultiple } = require('../middleware/uploadMiddleware');
const { 
  addProduct, 
  getMyProducts, 
  getPublicProducts, 
  getProductDetails,
  updateNegotiationSettings,
  addReview
} = require('../controllers/productController');

// Seller Only
router.get('/my-products', authMiddleware, checkRole('seller'), getMyProducts);
router.post('/add', authMiddleware, checkRole('seller'), uploadMultiple, addProduct);
router.put('/:id/negotiation-settings', authMiddleware, checkRole('seller'), updateNegotiationSettings);

// Public
router.get('/', getPublicProducts);
router.get('/:id', getProductDetails);

// Customer Only
router.post('/:id/review', authMiddleware, checkRole('customer'), addReview);

module.exports = router;
