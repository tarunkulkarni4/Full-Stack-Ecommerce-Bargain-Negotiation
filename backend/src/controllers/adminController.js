const Product = require('../models/Product');
const Order = require('../models/Order');
const Seller = require('../models/Seller');
const Customer = require('../models/User');
const Negotiation = require('../models/Negotiation');
const ActivityLog = require('../models/ActivityLog');
const AdminConfig = require('../models/AdminConfig');
const AdminNotification = require('../models/AdminNotification');
const bcrypt = require('bcryptjs');

// Helper to log admin actions
const logActivity = async (adminId, action, type, id, name) => {
  try {
    await ActivityLog.create({
      adminId,
      action,
      targetType: type,
      targetId: id,
      targetName: name
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

// @GET /api/admin/pending-products [admin only]
const getPendingProducts = async (req, res) => {
  try {
    const products = await Product.find({ isApproved: false }).populate('sellerId', 'name email phone uniqueLoginId address');
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/admin/approve-product/:id
const approveProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    await logActivity(req.user.id, 'Approved product', 'product', product._id, product.title);
    res.status(200).json({ message: 'Product approved', product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/admin/reject-product/:id
const rejectProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    await logActivity(req.user.id, 'Rejected product', 'product', product._id, product.title);
    res.status(200).json({ message: 'Product rejected' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/admin/verify-seller/:id
const verifySeller = async (req, res) => {
  try {
    const seller = await Seller.findByIdAndUpdate(req.params.id, { isVerified: true, verificationStatus: 'verified' }, { new: true });
    if(!seller) return res.status(404).json({ message: 'Seller not found' });
    
    await logActivity(req.user.id, 'Verified seller', 'seller', seller._id, seller.name);
    res.status(200).json({ message: 'Seller verified successfully', seller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const rejectSellerVerification = async (req, res) => {
  try {
    const seller = await Seller.findByIdAndUpdate(req.params.id, { verificationStatus: 'rejected' }, { new: true });
    res.status(200).json({ message: 'Seller verification rejected', seller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/admin/platform-stats
const getPlatformStats = async (req, res) => {
  try {
    const [orders, sellersCount, customersCount, productsCount, negotiationsTotal, negotiationsAccepted] = await Promise.all([
      Order.find({}),
      Seller.countDocuments({}),
      Customer.countDocuments({}),
      Product.countDocuments({}),
      Negotiation.countDocuments({}),
      Negotiation.countDocuments({ status: 'accepted' })
    ]);

    const totalGMV = orders.reduce((acc, o) => acc + (o.finalPrice || 0), 0);
    const pendingApprovals = await Product.countDocuments({ isApproved: false });
    const negotiationAcceptRate = negotiationsTotal === 0 ? 0 : ((negotiationsAccepted / negotiationsTotal) * 100).toFixed(1);

    // Monthly revenue (current month)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyRevenue = orders
      .filter(o => new Date(o.createdAt) >= startOfMonth)
      .reduce((acc, o) => acc + (o.finalPrice || 0), 0);

    // Top Category logic (simplified for demonstration)
    const categoryCounts = await Product.aggregate([
        { $match: { isApproved: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 }
    ]);
    const topCategory = categoryCounts[0]?._id || "General";

    res.status(200).json({
      stats: {
        totalGMV,
        totalSellers: sellersCount,
        totalCustomers: customersCount,
        totalProducts: productsCount,
        totalOrders: orders.length,
        pendingApprovals,
        negotiationAcceptRate,
        topCategory,
        monthlyRevenue
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/admin/activity-log
const getActivityLog = async (req, res) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(20);
    res.status(200).json({ logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/admin/change-password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const adminPasswordEnv = process.env.ADMIN_PASSWORD || "admin123";

    if (currentPassword !== adminPasswordEnv) {
      return res.status(401).json({ message: 'Current password incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Persist in DB
    await AdminConfig.findOneAndUpdate(
       { key: 'hashed_admin_password' }, 
       { value: hashedPassword }, 
       { upsert: true }
    );

    // Update runtime env (optional but helpful if app doesn't restart)
    process.env.ADMIN_PASSWORD = newPassword;

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Existing controllers
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customerId', 'name email')
      .populate('sellerId', 'name email')
      .populate('productId', 'title actualPrice');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllSellers = async (req, res) => {
  try {
    const sellers = await Seller.find().select('-password');
    const sellersData = await Promise.all(sellers.map(async (seller) => {
      const productCount = await Product.countDocuments({ sellerId: seller._id });
      return { ...seller._doc, productCount };
    }));
    res.status(200).json({ sellers: sellersData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().select('-password');
    const customersData = await Promise.all(customers.map(async (customer) => {
      const orders = await Order.find({ customerId: customer._id }).populate('productId', 'title');
      return { ...customer._doc, orderHistory: orders };
    }));
    res.status(200).json({ customers: customersData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { reason } = req.body;
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    await logActivity(req.user.id, 'Deleted product', 'product', product._id, product.title);
    res.status(200).json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDeletedProducts = async (req, res) => {
  try {
    const DeletedProduct = require('../models/DeletedProduct');
    const deletedProducts = await DeletedProduct.find()
      .populate('sellerId', 'name email uniqueLoginId phone')
      .sort({ deletedAt: -1 });
    res.status(200).json({ deletedProducts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllNegotiations = async (req, res) => {
  try {
    const negotiations = await Negotiation.find()
      .populate('customerId', 'name email')
      .populate('productId', 'title actualPrice negotiablePrice sellerId')
      .populate({
        path: 'productId',
        populate: {
          path: 'sellerId',
          model: 'Seller',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });
    res.status(200).json({ negotiations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBlockedCustomers = async (req, res) => {
  try {
    const NegotiationMeta = require('../models/NegotiationMeta');
    const blocked = await NegotiationMeta.find({ isBlocked: true })
      .populate('customerId', 'name email')
      .populate('productId', 'title images')
      .sort({ updatedAt: -1 });
    res.status(200).json({ blocked });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLowTrustCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({ trustScore: { $lt: 80 } })
      .select('name email trustScore abandonedDeals totalOrdersPlaced')
      .sort({ trustScore: 1 });
    res.status(200).json({ customers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const unblockNegotiation = async (req, res) => {
  try {
    const { customerId, productId } = req.body;
    const NegotiationMeta = require('../models/NegotiationMeta');
    const Product = require('../models/Product');
    const product = await Product.findById(productId);
    
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const meta = await NegotiationMeta.findOneAndUpdate(
      { customerId, productId },
      {
        isBlocked: false,
        totalAttempts: 0,
        cooldownEndsAt: null,
        progressiveFloor: product.negotiablePrice,
        blockReason: ''
      },
      { new: true }
    );

    await logActivity(req.user.id, 'Unblocked customer negotiation', 'negotiationMeta', meta?._id || productId, 'Unblock Negotiation');
    res.status(200).json({ message: 'Customer unblocked successfully for this product' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = await AdminNotification.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ notifications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    await AdminNotification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.status(200).json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPendingProducts,
  approveProduct,
  rejectProduct,
  verifySeller,
  rejectSellerVerification,
  getPlatformStats,
  getActivityLog,
  changePassword,
  getAllOrders,
  getAllSellers,
  getAllCustomers,
  deleteProduct,
  getDeletedProducts,
  getAllNegotiations,
  getBlockedCustomers,
  getLowTrustCustomers,
  unblockNegotiation,
  getNotifications,
  markNotificationAsRead
};
