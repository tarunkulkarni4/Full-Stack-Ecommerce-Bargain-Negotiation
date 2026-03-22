const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const {
  getPendingProducts,
  approveProduct,
  rejectProduct,
  verifySeller,
  rejectSellerVerification,
  getPlatformStats,
  getActivityLog,
  changePassword,
  getAllOrders,
  getAllSellers,
  getAllCustomers,
  deleteProduct,
  getDeletedProducts,
  getAllNegotiations,
  getBlockedCustomers,
  getLowTrustCustomers,
  unblockNegotiation,
  getNotifications,
  markNotificationAsRead
} = require('../controllers/adminController');

// Admin only routes
router.use(authMiddleware, checkRole('admin'));

router.get('/pending-products', getPendingProducts);
router.put('/approve-product/:id', approveProduct);
router.put('/reject-product/:id', rejectProduct);
router.put('/verify-seller/:id', verifySeller);
router.put('/reject-seller-verification/:id', rejectSellerVerification);

// Platform stats & Activity logs
router.get('/platform-stats', getPlatformStats);
router.get('/activity-log', getActivityLog);

// Account actions
router.put('/change-password', changePassword);

// Management routes
router.get('/all-orders', getAllOrders);
router.get('/all-sellers', getAllSellers);
router.get('/all-customers', getAllCustomers);
router.delete('/delete-product/:id', deleteProduct);
router.get('/deleted-products', getDeletedProducts);

// Negotiation Monitoring Routes
router.get('/negotiations', getAllNegotiations);
router.get('/blocked-customers', getBlockedCustomers);
router.get('/low-trust-customers', getLowTrustCustomers);
router.put('/unblock-negotiation', unblockNegotiation);

// Notifications
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationAsRead);

module.exports = router;
