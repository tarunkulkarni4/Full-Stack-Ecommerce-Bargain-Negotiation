const User = require('../models/User');
const Seller = require('../models/Seller');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD } = require('../config/env');
const { generateUniqueId } = require('../utils/generateUniqueId');

// @POST /api/auth/seller/signup
const sellerSignup = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    
    // Check if seller already exists
    const existingSeller = await Seller.findOne({ email });
    if (existingSeller) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Generate uniqueLoginId (8-char alphanumeric)
    const uniqueLoginId = await generateUniqueId();

    const seller = new Seller({
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      uniqueLoginId,
      isApproved: false // Admin must approve later
    });

    await seller.save();

    res.status(201).json({ 
      message: 'Seller registered. Please use your uniqueLoginId to login.',
      uniqueLoginId 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/auth/seller/login
const sellerLogin = async (req, res) => {
  try {
    const { uniqueLoginId, password } = req.body;
    
    // Find seller by uniqueLoginId
    const seller = await Seller.findOne({ uniqueLoginId });
    if (!seller) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Compare password
    const isMatched = await bcrypt.compare(password, seller.password);
    if (!isMatched) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Return JWT with { id, role: "seller" }
    const token = jwt.sign({ id: seller._id, role: 'seller' }, JWT_SECRET, { expiresIn: '1d' });
    
    res.status(200).json({ token, id: seller._id, role: 'seller' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/auth/customer/signup
const customerSignup = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      address: address || 'N/A'
    });

    await user.save();

    // Return JWT with { id, role: "customer" }
    const token = jwt.sign({ id: user._id, role: 'customer' }, JWT_SECRET, { expiresIn: '1d' });
    
    res.status(201).json({ 
      token, 
      id: user._id, 
      role: 'customer',
      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @POST /api/auth/customer/login
const customerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Return JWT with { id, role: "customer" }
    const token = jwt.sign({ id: user._id, role: 'customer' }, JWT_SECRET, { expiresIn: '1d' });
    
    res.status(200).json({ 
      token, 
      id: user._id, 
      role: 'customer',
      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @POST /api/auth/admin/login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const AdminConfig = require('../models/AdminConfig');
    
    // Check if we have a persisted custom password
    const config = await AdminConfig.findOne({ key: 'hashed_admin_password' });
    
    if (email === ADMIN_EMAIL) {
      let isMatched = false;
      if (config) {
        // Use bcrypt for stored hashed password
        isMatched = await bcrypt.compare(password, config.value);
      } else {
        // Fallback to env variable
        isMatched = (password === ADMIN_PASSWORD);
      }

      if (isMatched) {
        // Return JWT with { role: "admin" }
        const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
        return res.status(200).json({ token, role: 'admin' });
      }
    }
    
    return res.status(401).json({ message: 'Invalid Admin credentials' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sellerSignup,
  sellerLogin,
  customerSignup,
  customerLogin,
  adminLogin
};
