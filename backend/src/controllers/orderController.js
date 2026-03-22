const Order = require('../models/Order');
const Product = require('../models/Product');
const Negotiation = require('../models/Negotiation');
const Seller = require('../models/Seller');
const { STRIPE_SECRET_KEY, CLIENT_URL } = require('../config/env');
const stripe = require('stripe')(STRIPE_SECRET_KEY);

// @POST /api/orders/place [customer only]
const placeOrder = async (req, res) => {
  try {
    const { negotiationId, paymentMethod } = req.body;
    
    const negotiation = await Negotiation.findById(negotiationId).populate('productId');
    if (!negotiation) {
      return res.status(404).json({ message: 'Negotiation not found' });
    }

    if (negotiation.status !== 'accepted') {
      return res.status(400).json({ message: 'Only accepted negotiations can be placed as orders' });
    }

    const product = negotiation.productId;
    if (!product) {
        return res.status(404).json({ message: 'Product linked to this negotiation no longer exists.' });
    }

    const negotiated = Number(negotiation.offeredPrice);
    const mrp = Number(product.actualPrice);
    const earned = mrp - negotiated;

    const orderData = {
      customerId: req.user.id,
      productId: negotiation.productId,
      sellerId: negotiation.sellerId,
      negotiationId: negotiationId,
      finalPrice: negotiated,
      mrpPrice: mrp,
      earnedAmount: earned,
      paymentMethod: paymentMethod,
      orderStatus: 'placed',
      paymentStatus: paymentMethod === 'COD' ? 'pending' : 'pending' // online will be paid after success
    };

    if (paymentMethod === 'Online') {
      // Create Stripe session
      console.log('Online payment triggered for negotiation:', negotiationId);
      console.log('Stripe Key length:', STRIPE_SECRET_KEY ? STRIPE_SECRET_KEY.length : 0);

      try {
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [{
            price_data: {
              currency: 'inr',
              product_data: {
                name: String(product.title),
                description: String(product.category),
              },
              unit_amount: Math.round(Number(negotiated) * 100),
            },
            quantity: 1,
          }],
          mode: 'payment',
          success_url: `${CLIENT_URL}/orders?success=true&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${CLIENT_URL}/?payment_cancelled=true`,
        });

        console.log('Stripe Session created successfully:', session.id);
        
        // Save order with session ID
        const order = new Order({ ...orderData, stripeSessionId: session.id });
        await order.save();
        
        return res.status(200).json({ 
          url: session.url,
          message: "Stripe session created"
        });
      } catch (stripeErr) {
        console.error('STRIPE SESSION ERROR:', stripeErr);
        throw stripeErr;
      }
    }

    // COD Fallback
    const order = new Order(orderData);
    await order.save();

    await Product.findByIdAndUpdate(negotiation.productId, { $inc: { totalOrders: 1 } });
    await Seller.findByIdAndUpdate(negotiation.sellerId, { $inc: { totalEarnings: earned } });

    res.status(201).json({ 
      message: "Order placed successfully (COD)", 
      order 
    });
  } catch (error) {
    console.error('PLACE ORDER ERROR:', error);
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/orders/verify-payment [customer only]
const verifyStripePayment = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      const order = await Order.findOneAndUpdate(
        { stripeSessionId: sessionId },
        { paymentStatus: 'paid' },
        { new: true }
      );

      if (order && order.paymentStatus === 'paid') {
          // Increment earnings & orders once verified
          await Product.findByIdAndUpdate(order.productId, { $inc: { totalOrders: 1 } });
          await Seller.findByIdAndUpdate(order.sellerId, { $inc: { totalEarnings: order.earnedAmount } });
          
          return res.status(200).json({ message: 'Payment verified and order finalized', order });
      }
    }
    
    res.status(400).json({ message: 'Payment not verified' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/orders/my-orders [customer only]
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id })
      .populate('productId', 'title images')
      .populate('sellerId', 'name email');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/orders/seller-orders [seller only]
const getSellerOrders = async (req, res) => {
  try {
    // Return only orders for THIS seller's products
    const orders = await Order.find({ sellerId: req.user.id })
      .populate('productId', 'title images')
      .populate('customerId', 'name email phone address');
    res.status(200).json({ orders });
  } catch (error) {
    console.error('Error in getSellerOrders:', error);
    res.status(500).json({ message: error.message });
  }

};

module.exports = {
  placeOrder,
  verifyStripePayment,
  getMyOrders,
  getSellerOrders
};
