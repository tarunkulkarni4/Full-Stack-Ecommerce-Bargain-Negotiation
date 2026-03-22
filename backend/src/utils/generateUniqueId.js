const Seller = require('../models/Seller');

const generateUniqueId = async () => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  const length = 8;
  
  let isUnique = false;
  while (!isUnique) {
    result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    // Check if duplicate exists in DB
    const existingSeller = await Seller.findOne({ uniqueLoginId: result });
    if (!existingSeller) {
      isUnique = true;
    }
  }
  
  return result;
};

module.exports = { generateUniqueId };
