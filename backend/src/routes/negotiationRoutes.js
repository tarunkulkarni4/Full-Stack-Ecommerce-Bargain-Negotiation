const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { 
  handleNegotiation, 
  getNegotiationDetails,
  acceptCounterOffer,
  getMyNegotiations,
  getNegotiationStatus,
  getActiveNegotiations,
  getSellerNegotiations
} = require('../controllers/negotiationController');

// Seller only
router.get('/seller-negotiations', authMiddleware, checkRole('seller'), getSellerNegotiations);

// Customer only
router.use(authMiddleware, checkRole('customer'));

router.get('/my-negotiations', getMyNegotiations);
router.get('/active', getActiveNegotiations);
router.get('/status/:productId', getNegotiationStatus);
router.post('/', handleNegotiation);
router.post('/accept-counter/:id', acceptCounterOffer);
router.get('/:negotiationId', getNegotiationDetails);

module.exports = router;
