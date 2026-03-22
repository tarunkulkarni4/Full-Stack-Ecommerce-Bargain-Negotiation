const express = require('express');
const router = express.Router();
const { 
  sellerSignup, 
  sellerLogin, 
  customerSignup, 
  customerLogin, 
  adminLogin 
} = require('../controllers/authController');

// Seller Auth
router.post('/seller/signup', sellerSignup);
router.post('/seller/login', sellerLogin);

// Customer Auth
router.post('/customer/signup', customerSignup);
router.post('/customer/login', customerLogin);

// Admin Auth
router.post('/admin/login', adminLogin);

module.exports = router;
