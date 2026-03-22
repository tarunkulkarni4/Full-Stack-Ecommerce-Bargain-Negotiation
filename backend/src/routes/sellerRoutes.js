const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');
const { 
  getSellerProfile, 
  updateSellerProfile, 
  markNotificationsRead, 
  getDeletedProducts,
  uploadAvatar,
  updateBusinessInfo,
  updateBankDetails,
  requestVerification,
  getEarningsByMonth,
  getOrders,
  updateOrderStatus
} = require('../controllers/sellerController');
const { getSellerNegotiations, getProductNegotiationAnalytics } = require('../controllers/negotiationController');

// Protect all routes below
router.use(authMiddleware, checkRole('seller'));

router.get('/profile', getSellerProfile);
router.get('/negotiations', getSellerNegotiations);
router.put('/profile', updateSellerProfile);
router.put('/notifications/read', markNotificationsRead);
router.get('/deleted-products', getDeletedProducts);

// Feature routes
router.put('/upload-avatar', uploadSingle, uploadAvatar);
router.put('/update-business-info', updateBusinessInfo);
router.put('/update-bank-details', updateBankDetails);
router.post('/request-verification', requestVerification);
router.get('/earnings-by-month', getEarningsByMonth);

// Order Management
router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Negotiation analytics
router.get('/product-analytics/:productId', getProductNegotiationAnalytics);

module.exports = router;
