module.exports = {
  categoryCooldowns: {
    Electronics: 0.016,
    Shoes: 0.016,
    Fashion: 0.016,
    Beauty: 0.016,
    Sports: 0.016,
    Home: 0.016
  },
  maxAttemptsPerProduct: 3,
  progressiveFloorIncrement: 0.07,
  concurrentNegotiationLimit: 2,
  trustScoreFloorMultiplier: {
    high: 1.0,    // trustScore >= 80: floor = seller min
    medium: 1.10, // trustScore 50-79: floor = min * 1.10
    low: 1.20     // trustScore < 50 or abandoned >= 3: floor * 1.20
  },
  dynamicDecayPercent: 0.05,
  dynamicDecayAfterDays: 30
};
