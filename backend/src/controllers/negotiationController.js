const Negotiation = require('../models/Negotiation');
const NegotiationMeta = require('../models/NegotiationMeta');
const Product = require('../models/Product');
const User = require('../models/User');
const { evaluateNegotiation } = require('../utils/negotiationEngine');

// @POST /api/negotiate [customer only]
const handleNegotiation = async (req, res) => {
  try {
    const { productId, offeredPrice } = req.body;
    const customerId = req.user.id;

    const product = await Product.findById(productId);
    const customer = await User.findById(customerId);

    if (!product || !product.isApproved) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const result = await evaluateNegotiation({
      customerId,
      productId,
      offeredPrice: Number(offeredPrice),
      product,
      customer
    });

    // If not allowed at all (window, cap, blocked, cooldown)
    if (!result.allowed) {
      return res.status(200).json({
        allowed: false,
        ...result
      });
    }

    // Save negotiation record
    const negotiation = await Negotiation.create({
      customerId,
      productId,
      sellerId: product.sellerId,
      offeredPrice: Number(offeredPrice),
      status: result.accepted ? 'accepted' : 'rejected',
      expiresAt: result.accepted
        ? new Date(Date.now() + 5 * 60 * 1000)
        : null,
      attemptNumber: result.attemptNumber,
      floorPriceApplied: result.effectiveFloor || product.negotiablePrice,
      cooldownEndsAt: result.cooldownEndsAt
    });

    return res.status(200).json({
      allowed: true,
      accepted: result.accepted,
      negotiationId: negotiation._id,
      negotiation,
      ...result
    });

  } catch (err) {
    console.error('Negotiation engine error:', err);
    res.status(500).json({ message: 'Negotiation engine error' });
  }
};

// @POST /api/negotiate/accept-counter/:id [customer only]
const acceptCounterOffer = async (req, res) => {
  try {
    const negotiation = await Negotiation.findById(req.params.id);
    if (!negotiation) return res.status(404).json({ message: 'Negotiation not found' });

    if (negotiation.status !== 'counter-offer') {
      return res.status(400).json({ message: 'This negotiation is not in counter-offer state' });
    }

    // Move to accepted state with the counter-offer price
    negotiation.offeredPrice = negotiation.counterOfferPrice;
    negotiation.status = 'accepted';
    negotiation.expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await negotiation.save();
    res.status(200).json({ message: 'Counter-offer accepted!', negotiation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/negotiate/:negotiationId [customer only]
const getNegotiationDetails = async (req, res) => {
  try {
    const negotiationId = req.params.negotiationId;
    const negotiation = await Negotiation.findById(negotiationId)
      .populate('productId', 'title actualPrice negotiablePrice images');
    
    if (!negotiation) {
      return res.status(404).json({ message: 'Negotiation not found' });
    }

    // Check if timer expired
    const isExpired = negotiation.status === 'accepted' && (negotiation.expiresAt && negotiation.expiresAt < new Date());

    res.status(200).json({ 
      negotiation,
      isExpired
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/negotiate/seller-negotiations [seller only]
const getSellerNegotiations = async (req, res) => {
  try {
    const negotiations = await Negotiation.find({ sellerId: req.user.id })
      .populate('productId', 'title images actualPrice negotiablePrice')
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ negotiations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/negotiate/my-negotiations [customer only]
const getMyNegotiations = async (req, res) => {
  try {
    const negotiations = await Negotiation.find({ customerId: req.user.id })
      .populate('productId', 'title actualPrice images')
      .sort({ createdAt: -1 });

    res.status(200).json({ negotiations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/negotiate/status/:productId [customer only]
const getNegotiationStatus = async (req, res) => {
  try {
    const customerId = req.user.id;
    const productId = req.params.productId;
    const customer = await User.findById(customerId);

    const meta = await NegotiationMeta.findOne({ customerId, productId });

    if (!meta) {
      return res.status(200).json({
        totalAttempts: 0,
        attemptsRemaining: 3,
        isBlocked: false,
        cooldownEndsAt: null,
        progressiveFloor: null,
        bestAcceptedPrice: null,
        trustScore: customer?.trustScore || 100
      });
    }

    return res.status(200).json({
      totalAttempts: meta.totalAttempts,
      attemptsRemaining: 3 - meta.totalAttempts,
      isBlocked: meta.isBlocked,
      cooldownEndsAt: meta.cooldownEndsAt,
      progressiveFloor: meta.progressiveFloor,
      bestAcceptedPrice: meta.bestAcceptedPrice,
      trustScore: customer?.trustScore || 100
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/negotiate/active [customer only]
const getActiveNegotiations = async (req, res) => {
  try {
    const negotiations = await Negotiation.find({
      customerId: req.user.id,
      status: 'accepted',
      expiresAt: { $gt: new Date() }
    })
      .populate('productId', 'title actualPrice images')
      .sort({ expiresAt: 1 });

    return res.status(200).json({
      activeCount: negotiations.length,
      negotiations
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/negotiate/product-analytics/:productId [seller only]
const getProductNegotiationAnalytics = async (req, res) => {
  try {
    const productId = req.params.productId;
    const sellerId = req.user.id;

    // Verify seller owns product
    const product = await Product.findById(productId);
    if (!product || product.sellerId.toString() !== sellerId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const allNegos = await Negotiation.find({ productId });

    // Today's negotiations
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayNegos = allNegos.filter(n => new Date(n.createdAt) >= startOfDay);

    // Acceptance rate
    const acceptedCount = allNegos.filter(n => n.status === 'accepted').length;
    const acceptRate = allNegos.length === 0 ? 0 : ((acceptedCount / allNegos.length) * 100).toFixed(1);

    // Average offered price
    const avgOfferedPrice = allNegos.length === 0 
      ? 0 
      : Math.round(allNegos.reduce((sum, n) => sum + n.offeredPrice, 0) / allNegos.length);

    // Offer range distribution
    const offers = allNegos.map(n => n.offeredPrice).sort((a, b) => a - b);
    const offerRange = offers.length > 0 
      ? { min: offers[0], max: offers[offers.length - 1] } 
      : { min: 0, max: 0 };

    // Customers on cooldown
    const cooldownCount = await NegotiationMeta.countDocuments({
      productId,
      cooldownEndsAt: { $gt: new Date() }
    });

    return res.status(200).json({
      totalNegotiations: allNegos.length,
      negotiationsToday: todayNegos.length,
      acceptRate: Number(acceptRate),
      avgOfferedPrice,
      offerRange,
      cooldownCount,
      dailyNegotiationCount: product.dailyNegotiationCount || 0,
      dailyNegotiationCap: product.dailyNegotiationCap,
      negotiationWindow: product.negotiationWindow
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  handleNegotiation,
  acceptCounterOffer,
  getNegotiationDetails,
  getSellerNegotiations,
  getMyNegotiations,
  getNegotiationStatus,
  getActiveNegotiations,
  getProductNegotiationAnalytics
};
