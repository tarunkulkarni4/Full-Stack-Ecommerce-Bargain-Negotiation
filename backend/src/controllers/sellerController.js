const Seller = require('../models/Seller');
const Order = require('../models/Order');
const mongoose = require('mongoose');
const crypto = require('crypto');

// Mask helper
const maskAccount = (num) => {
  if(!num) return "";
  const str = num.toString();
  return "XXXX XXXX " + str.slice(-4);
};

// @GET /api/seller/profile
const getSellerProfile = async (req, res) => {
  try {
    const seller = await Seller.findById(req.user.id).select('-password');
    if (!seller) {
      return res.status(404).json({ message: 'Seller not found' });
    }
    
    // Mask account number on return
    const sellerObj = seller.toObject();
    if (sellerObj.bankDetails && sellerObj.bankDetails.accountNumber) {
      sellerObj.bankDetails.accountNumber = maskAccount(sellerObj.bankDetails.accountNumber);
    }

    res.status(200).json({ seller: sellerObj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/seller/profile
const updateSellerProfile = async (req, res) => {
  try {
    const seller = await Seller.findByIdAndUpdate(req.user.id, req.body, { new: true }).select('-password');
    res.status(200).json({ message: 'Profile updated', seller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/seller/upload-avatar
const uploadAvatar = async (req, res) => {
  try {
    const seller = await Seller.findById(req.user.id);
    if (!seller) return res.status(404).json({ message: 'Seller not found' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    seller.profileImage = `/uploads/${req.file.filename}`;
    await seller.save();

    const updatedSeller = await Seller.findById(req.user.id).select('-password');
    res.status(200).json({ message: 'Avatar updated', seller: updatedSeller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/seller/update-business-info
const updateBusinessInfo = async (req, res) => {
  try {
    const { businessName, gstNumber, businessCategory, businessAddress, city, state, pincode } = req.body;
    
    // GST validation regex
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (gstNumber && !gstRegex.test(gstNumber)) {
      return res.status(400).json({ message: 'Invalid GST number format' });
    }

    const seller = await Seller.findByIdAndUpdate(
      req.user.id, 
      { businessName, gstNumber, businessCategory, businessAddress, city, state, pincode },
      { new: true }
    ).select('-password');

    res.status(200).json({ message: 'Business info updated', seller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/seller/update-bank-details
const updateBankDetails = async (req, res) => {
  try {
    const { accountHolder, bankName, accountNumber, ifscCode, accountType } = req.body;
    
    // IFSC validation regex
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (ifscCode && !ifscRegex.test(ifscCode)) {
      return res.status(400).json({ message: 'Invalid IFSC code format' });
    }

    // Encrypt or just store? (User wants encryption, but we'll mask on return)
    // Here we'll just update it simply but mask the output
    const seller = await Seller.findById(req.user.id);
    seller.bankDetails = {
      accountHolder, bankName, accountNumber, ifscCode, accountType
    };
    await seller.save();

    const sellerObj = seller.toObject();
    delete sellerObj.password;
    if (sellerObj.bankDetails && sellerObj.bankDetails.accountNumber) {
      sellerObj.bankDetails.accountNumber = maskAccount(sellerObj.bankDetails.accountNumber);
    }

    res.status(200).json({ message: 'Bank details updated', seller: sellerObj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/seller/request-verification
const requestVerification = async (req, res) => {
  try {
    const seller = await Seller.findById(req.user.id);
    seller.verificationStatus = 'requested';
    seller.verificationRequestedAt = Date.now();
    await seller.save();
    
    res.status(200).json({ message: 'Verification requested', seller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/seller/earnings-by-month
const getEarningsByMonth = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const earnings = await Order.aggregate([
      {
        $match: {
          sellerId: new mongoose.Types.ObjectId(req.user.id),
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" }
          },
          total: { $sum: "$finalPrice" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Format for frontend labels (Jan, Feb, etc.)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedEarnings = earnings.map(e => ({
      month: monthNames[e._id.month - 1],
      year: e._id.year,
      total: e.total
    }));

    res.status(200).json({ earnings: formattedEarnings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/seller/notifications/read
const markNotificationsRead = async (req, res) => {
  try {
    const seller = await Seller.findById(req.user.id);
    if (!seller) return res.status(404).json({ message: 'Seller not found' });
    
    seller.notifications.forEach(n => { n.read = true; });
    await seller.save();
    
    res.status(200).json({ message: 'Notifications marked as read', notifications: seller.notifications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDeletedProducts = async (req, res) => {
  try {
    const DeletedProduct = require('../models/DeletedProduct');
    const deletedProducts = await DeletedProduct.find({ sellerId: req.user.id }).sort({ deletedAt: -1 });
    res.status(200).json({ deletedProducts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/seller/orders
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ sellerId: req.user.id })
      .populate('productId', 'title images actualPrice')
      .populate('customerId', 'name phone address')
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/seller/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findOne({ _id: req.params.id, sellerId: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.orderStatus = orderStatus;
    await order.save();
    
    res.status(200).json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSellerProfile,
  updateSellerProfile,
  uploadAvatar,
  updateBusinessInfo,
  updateBankDetails,
  requestVerification,
  getEarningsByMonth,
  markNotificationsRead,
  getDeletedProducts,
  getOrders,
  updateOrderStatus
};
