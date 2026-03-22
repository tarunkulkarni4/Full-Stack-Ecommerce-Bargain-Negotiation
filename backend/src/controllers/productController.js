const Product = require('../models/Product');
const Order = require('../models/Order');
const AdminNotification = require('../models/AdminNotification');
const User = require('../models/Seller');
const fs = require('fs');
const path = require('path');
// @POST /api/products/add [seller only]
const addProduct = async (req, res) => {
  try {
    const { title, description, category, actualPrice, negotiablePrice } = req.body;
    
    // images should be in req.files if multiple
    let images = [];
    if (req.files) {
      images = req.files.map(file => `/uploads/${file.filename}`);
    } else if (req.file) {
      images = [`/uploads/${req.file.filename}`];
    }

    const product = new Product({
      sellerId: req.user.id,
      title,
      description,
      category,
      images,
      actualPrice,
      negotiablePrice,
      isApproved: false, // Must be approved by admin
      isActive: true
    });

    await product.save();

    // Create admin notification
    try {
      const seller = await User.findById(req.user.id);
      await AdminNotification.create({
        type: 'product_submission',
        message: `New request: ${seller?.name || 'Seller'} submitted product "${product.title}"`,
        referenceId: product._id
      });
    } catch (err) {
      console.error('Notification creation failed', err);
    }

    res.status(201).json({ 
      message: 'Product submitted for admin approval', 
      product 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/products/my-products [seller only]
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user.id });
    res.status(200).json({ products });
  } catch (error) {
    console.error('Error in getMyProducts:', error);
    res.status(500).json({ message: error.message });
  }

};

// @GET /api/products [public]
const getPublicProducts = async (req, res) => {
  try {
    const { category } = req.query;
    let query = { isApproved: true, isActive: true };
    
    if (category) {
      query.category = category;
    }

    const products = await Product.find(query);
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/products/:id [public]
const getProductDetails = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('sellerId', 'name profileImage');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/products/:id/negotiation-settings [seller only]
const updateNegotiationSettings = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Ensure seller owns this product
    if (product.sellerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { negotiationWindow, dailyNegotiationCap } = req.body;

    if (negotiationWindow) {
      const { isEnabled, startHour, endHour } = negotiationWindow;
      if (startHour !== undefined && (startHour < 0 || startHour > 23)) {
        return res.status(400).json({ message: 'startHour must be 0-23' });
      }
      if (endHour !== undefined && (endHour < 0 || endHour > 23)) {
        return res.status(400).json({ message: 'endHour must be 0-23' });
      }
      if (startHour !== undefined && endHour !== undefined && endHour <= startHour) {
        return res.status(400).json({ message: 'endHour must be greater than startHour' });
      }
      product.negotiationWindow = {
        isEnabled: isEnabled !== undefined ? isEnabled : product.negotiationWindow.isEnabled,
        startHour: startHour !== undefined ? startHour : product.negotiationWindow.startHour,
        endHour: endHour !== undefined ? endHour : product.negotiationWindow.endHour
      };
    }

    if (dailyNegotiationCap !== undefined) {
      product.dailyNegotiationCap = dailyNegotiationCap;
    }

    await product.save();
    res.status(200).json({ message: 'Negotiation settings updated', product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/products/:id/review [customer only]
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    // Check if user has bought this product
    const order = await Order.findOne({ customerId: req.user.id, productId: req.params.id });
    if (!order) {
      return res.status(403).json({ message: 'You can only review products you have purchased.' });
    }

    // Check if user already reviewed
    const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user.id);
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    const review = {
      user: req.user.id,
      userName: req.user.name,
      rating: Number(rating),
      comment
    };

    product.reviews.push(review);
    
    // Update avg
    const numReviews = product.reviews.length;
    product.averageRating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

    await product.save();
    res.status(201).json({ message: 'Review added', product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addProduct,
  getMyProducts,
  getPublicProducts,
  getProductDetails,
  updateNegotiationSettings,
  addReview
};
