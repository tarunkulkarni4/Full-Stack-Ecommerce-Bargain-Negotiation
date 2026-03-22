const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { 
  placeOrder, 
  verifyStripePayment,
  getMyOrders, 
  getSellerOrders 
} = require('../controllers/orderController');

// Shared protection
router.use(authMiddleware);

// Customer Only
router.post('/place', checkRole('customer'), placeOrder);
router.post('/verify-payment', checkRole('customer'), verifyStripePayment);
router.get('/my-orders', checkRole('customer'), getMyOrders);

// Seller Only
router.get('/seller-orders', checkRole('seller'), getSellerOrders);

module.exports = router;
