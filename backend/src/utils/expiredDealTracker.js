const cron = require('node-cron');
const Negotiation = require('../models/Negotiation');
const User = require('../models/User');
const Order = require('../models/Order');

function startExpiredDealTracker() {
  // Run every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      // Find all accepted negotiations past expiry with no order
      const expiredNegotiations = await Negotiation.find({
        status: 'accepted',
        expiresAt: { $lt: new Date() }
      });

      for (const neg of expiredNegotiations) {
        // Check if order was placed
        const orderExists = await Order.findOne({
          negotiationId: neg._id
        });

        if (!orderExists) {
          // Mark as expired
          neg.status = 'expired';
          await neg.save();

          // Penalize customer trust score
          const customer = await User.findById(neg.customerId);
          if (customer) {
            customer.abandonedDeals = (customer.abandonedDeals || 0) + 1;
            customer.trustScore = Math.max(0, (customer.trustScore || 100) - 10);

            // Extra penalty thresholds
            if (customer.abandonedDeals >= 5) {
              customer.trustScore = Math.min(customer.trustScore, 30);
            } else if (customer.abandonedDeals >= 3) {
              customer.trustScore = Math.min(customer.trustScore, 50);
            }

            await customer.save();
          }
        }
      }

      if (expiredNegotiations.length > 0) {
        console.log(`[ExpiredDealTracker] Processed ${expiredNegotiations.length} expired negotiations`);
      }
    } catch (err) {
      console.error('Expired deal tracker error:', err);
    }
  });

  console.log('[ExpiredDealTracker] Cron job started (every 5 minutes)');
}

module.exports = { startExpiredDealTracker };
