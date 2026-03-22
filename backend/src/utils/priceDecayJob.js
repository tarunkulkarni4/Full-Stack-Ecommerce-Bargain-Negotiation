const cron = require('node-cron');
const Product = require('../models/Product');

function startPriceDecayJob() {
  // Run every day at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      // Products older than 30 days with no orders
      const staleProducts = await Product.find({
        isApproved: true,
        totalOrders: 0,
        createdAt: { $lt: thirtyDaysAgo }
      });

      for (const product of staleProducts) {
        const decayedFloor = Math.ceil(
          product.negotiablePrice * (1 - 0.05)
        );
        // Don't go below 50% of actual price
        const minAllowed = Math.ceil(product.actualPrice * 0.5);
        product.negotiablePrice = Math.max(decayedFloor, minAllowed);

        await product.save();
      }

      console.log(`[PriceDecay] Applied decay to ${staleProducts.length} stale products`);
    } catch (err) {
      console.error('Price decay job error:', err);
    }
  });

  console.log('[PriceDecay] Cron job started (daily at midnight)');
}

module.exports = { startPriceDecayJob };
