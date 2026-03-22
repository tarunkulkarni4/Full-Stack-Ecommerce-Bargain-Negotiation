const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');
const { 
  getCustomerProfile, 
  updateCustomerProfile,
  uploadAvatar,
  getAddresses,
  addAddress,
  editAddress,
  deleteAddress,
  setDefaultAddress,
  getWishlist,
  toggleWishlist
} = require('../controllers/customerController');

// Customer Only
router.use(authMiddleware, checkRole('customer'));

router.get('/profile', getCustomerProfile);
router.put('/profile', updateCustomerProfile);

// Avatar
router.put('/upload-avatar', uploadSingle, uploadAvatar);

// Address Book
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.put('/addresses/:id', editAddress);
router.delete('/addresses/:id', deleteAddress);
router.put('/addresses/:id/set-default', setDefaultAddress);

// Wishlist
router.get('/wishlist', getWishlist);
router.post('/wishlist/toggle', toggleWishlist);

module.exports = router;
