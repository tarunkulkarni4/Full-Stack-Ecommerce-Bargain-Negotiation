const config = require('../config/negotiationConfig');

/**
 * Advanced Negotiation Engine v2
 * Evaluates a negotiation offer against product rules, customer trust, 
 * attempt history, cooldowns, and progressive floor pricing.
 */
async function evaluateNegotiation({
  customerId,
  productId,
  offeredPrice,
  product,
  customer
}) {
  const NegotiationMeta = require('../models/NegotiationMeta');
  const Negotiation = require('../models/Negotiation');

  // --- CHECK 1: Negotiation Window ---
  if (product.negotiationWindow && product.negotiationWindow.isEnabled) {
    const now = new Date();
    const currentHour = now.getHours();
    const { startHour, endHour } = product.negotiationWindow;
    if (currentHour < startHour || currentHour >= endHour) {
      const nextOpen = new Date();
      nextOpen.setHours(startHour, 0, 0, 0);
      if (currentHour >= endHour) nextOpen.setDate(nextOpen.getDate() + 1);
      return {
        allowed: false,
        reason: 'WINDOW_CLOSED',
        message: 'Negotiation is currently closed for this product',
        nextOpenAt: nextOpen
      };
    }
  }

  // --- CHECK 2: Daily Cap ---
  if (product.dailyNegotiationCap !== null && product.dailyNegotiationCap !== undefined) {
    const now = new Date();
    // Reset daily count if new day
    if (!product.dailyCapResetAt || now > product.dailyCapResetAt) {
      product.dailyNegotiationCount = 0;
      const tomorrow = new Date();
      tomorrow.setHours(24, 0, 0, 0);
      product.dailyCapResetAt = tomorrow;
      await product.save();
    }
    if (product.dailyNegotiationCount >= product.dailyNegotiationCap) {
      const tomorrow = new Date();
      tomorrow.setHours(24, 0, 0, 0);
      return {
        allowed: false,
        reason: 'DAILY_CAP_REACHED',
        message: 'Negotiation slots are full for today',
        resetsAt: tomorrow
      };
    }
  }

  // --- CHECK 3: Get or Create NegotiationMeta ---
  let meta = await NegotiationMeta.findOne({ customerId, productId });
  if (!meta) {
    meta = await NegotiationMeta.create({
      customerId,
      productId,
      progressiveFloor: product.negotiablePrice
    });
  }

  // --- CHECK 4: Blocked Customer ---
  if (meta.isBlocked) {
    return {
      allowed: false,
      reason: 'PERMANENTLY_BLOCKED',
      message: meta.blockReason || 'You have used all attempts for this product'
    };
  }

  // --- CHECK 5: Cooldown Check ---
  if (meta.cooldownEndsAt && new Date() < meta.cooldownEndsAt) {
    return {
      allowed: false,
      reason: 'COOLDOWN_ACTIVE',
      message: 'You must wait before negotiating this product again',
      cooldownEndsAt: meta.cooldownEndsAt
    };
  }

  // --- CHECK 6: Attempt Limit ---
  if (meta.totalAttempts >= config.maxAttemptsPerProduct) {
    meta.isBlocked = true;
    meta.blockReason = 'Maximum negotiation attempts reached for this product';
    await meta.save();
    return {
      allowed: false,
      reason: 'MAX_ATTEMPTS_REACHED',
      message: 'You have used all 3 attempts for this product',
      attemptsUsed: meta.totalAttempts
    };
  }

  // --- CHECK 7: Concurrent Negotiation Limit ---
  const activeNegotiations = await Negotiation.countDocuments({
    customerId,
    status: 'accepted',
    expiresAt: { $gt: new Date() }
  });
  if (activeNegotiations >= config.concurrentNegotiationLimit) {
    return {
      allowed: false,
      reason: 'CONCURRENT_LIMIT',
      message: 'Complete your existing active deals before starting new ones',
      activeCount: activeNegotiations
    };
  }

  // --- CALCULATE EFFECTIVE FLOOR ---
  let effectiveFloor = meta.progressiveFloor || product.negotiablePrice;

  // Trust score adjustment
  let trustMultiplier = config.trustScoreFloorMultiplier.high;
  if ((customer.abandonedDeals && customer.abandonedDeals >= 3) || (customer.trustScore !== undefined && customer.trustScore < 50)) {
    trustMultiplier = config.trustScoreFloorMultiplier.low;
  } else if (customer.trustScore !== undefined && customer.trustScore < 80) {
    trustMultiplier = config.trustScoreFloorMultiplier.medium;
  }
  effectiveFloor = Math.ceil(effectiveFloor * trustMultiplier);

  // Price memory: can never go below best accepted price
  if (meta.bestAcceptedPrice && offeredPrice < meta.bestAcceptedPrice) {
    return {
      allowed: true,
      accepted: false,
      reason: 'BELOW_PRICE_MEMORY',
      message: `Your best deal was ₹${meta.bestAcceptedPrice}. You cannot offer less.`,
      priceMemory: meta.bestAcceptedPrice,
      effectiveFloor
    };
  }

  // --- EVALUATE OFFER ---
  const attemptNumber = meta.totalAttempts + 1;
  const cooldownHours = config.categoryCooldowns[product.category] || 24;
  const cooldownEndsAt = new Date(Date.now() + cooldownHours * 60 * 60 * 1000);

  // Update meta attempt count and cooldown
  meta.totalAttempts = attemptNumber;
  meta.lastAttemptAt = new Date();
  meta.cooldownEndsAt = cooldownEndsAt;

  // USER REQUIREMENT: Always accept if offeredPrice is between MRP and Min Price
  if (offeredPrice >= product.negotiablePrice) {
    // ACCEPTED IMMEDIATELY
    meta.bestAcceptedPrice = offeredPrice;

    // Increment daily cap count
    if (product.dailyNegotiationCap !== null && product.dailyNegotiationCap !== undefined) {
      product.dailyNegotiationCount += 1;
      await product.save();
    }

    await meta.save();
    return {
      allowed: true,
      accepted: true,
      finalPrice: offeredPrice,
      attemptNumber,
      cooldownEndsAt,
      attemptsRemaining: config.maxAttemptsPerProduct - attemptNumber
    };
  }

  if (offeredPrice >= effectiveFloor) {
    // ACCEPTED based on trust/progressive floor constraints
    meta.bestAcceptedPrice = offeredPrice;

    // Increment daily cap count
    if (product.dailyNegotiationCap !== null && product.dailyNegotiationCap !== undefined) {
      product.dailyNegotiationCount += 1;
      await product.save();
    }

    await meta.save();
    return {
      allowed: true,
      accepted: true,
      finalPrice: offeredPrice,
      attemptNumber,
      cooldownEndsAt,
      attemptsRemaining: config.maxAttemptsPerProduct - attemptNumber
    };

  } else {
    // REJECTED — raise progressive floor for next attempt
    const newFloor = Math.ceil(
      effectiveFloor * (1 + config.progressiveFloorIncrement)
    );
    meta.progressiveFloor = newFloor;

    // Block if this was the last attempt
    if (attemptNumber >= config.maxAttemptsPerProduct) {
      meta.isBlocked = true;
      meta.blockReason = 'Maximum attempts reached';
    }

    await meta.save();

    return {
      allowed: true,
      accepted: false,
      attemptNumber,
      attemptsRemaining: config.maxAttemptsPerProduct - attemptNumber,
      cooldownEndsAt,
      effectiveFloor,
      nextFloor: newFloor,
      isLastAttempt: attemptNumber >= config.maxAttemptsPerProduct,
      message: attemptNumber >= config.maxAttemptsPerProduct
        ? 'Final attempt used. This product is now locked for negotiation.'
        : `Try offering at least ₹${newFloor} next time`
    };
  }
}

module.exports = { evaluateNegotiation };
