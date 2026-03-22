const app = require('./app');
const connectDB = require('./config/db');
const { PORT } = require('./config/env');
const { startExpiredDealTracker } = require('./utils/expiredDealTracker');
const { startPriceDecayJob } = require('./utils/priceDecayJob');

// Connect to Database then start server + cron jobs
connectDB().then(() => {
  // Start background jobs after DB connects
  startExpiredDealTracker();
  startPriceDecayJob();

  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}).catch((err) => {
  console.error('DB Connection failed:', err);
  process.exit(1);
});
