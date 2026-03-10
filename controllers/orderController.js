const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const { sendOrderConfirmationEmail } = require('../utils/emailService');

// Get checkout page
exports.getCheckout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price images stock paymentMethod'
    });

    if (!cart || cart.items.length === 0) {
      req.flash('error_msg', 'Your cart is empty');
      return res.redirect('/cart');
    }

    // Calculate prices
    let itemsPrice = 0;

    for (const item of cart.items) {
      itemsPrice += item.product.price * item.quantity;
    }

    const taxPrice = itemsPrice * 0.18; // 18% tax
    const shippingPrice = itemsPrice > 1000 ? 0 : 100; // Free shipping over ₹1000
    const totalPrice = itemsPrice + taxPrice + shippingPrice;

    // Check if any product is online payment only
    const hasOnlineOnlyProducts = cart.items.some(item =>
      item.product.paymentMethod === 'online'
    );

    // Check if any product is cash payment only
    const hasCashOnlyProducts = cart.items.some(item =>
      item.product.paymentMethod === 'cash'
    );

    // Determine available payment methods
    const allowCashPayment = !hasOnlineOnlyProducts;
    const allowOnlinePayment = !hasCashOnlyProducts;

    res.render('checkout', {
      title: 'Checkout',
      cart,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      user: req.user,
      allowCashPayment,
      allowOnlinePayment,
      hasOnlineOnlyProducts
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error processing checkout');
    res.redirect('/cart');
  }
};

// Create Razorpay order
exports.createOrder = async (req, res) => {
  try {
    const {
      paymentMethod,
      address,
      city,
      postalCode,
      country,
      state,
      phone
    } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price images stock _id paymentMethod'
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    // Check if any product is online payment only
    const hasOnlineOnlyProducts = cart.items.some(item =>
      item.product.paymentMethod === 'online'
    );

    // Validate payment method against product restrictions
    if (paymentMethod === 'cash' && hasOnlineOnlyProducts) {
      return res.status(400).json({
        error: 'Some items in your cart require online payment. Please select online payment method.'
      });
    }

    // Calculate prices
    let itemsPrice = 0;
    const orderItems = [];

    for (const item of cart.items) {
      itemsPrice += item.product.price * item.quantity;

      // Check if product is in stock
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          error: `${item.product.name} has only ${item.product.stock} items in stock`
        });
      }

      orderItems.push({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        image: item.product.images[0]
      });
    }

    const taxPrice = itemsPrice * 0.18; // 18% tax
    const shippingPrice = itemsPrice > 1000 ? 0 : 100; // Free shipping over ₹1000
    const totalPrice = itemsPrice + taxPrice + shippingPrice;

    // Create order in database
    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress: {
        address,
        city,
        postalCode,
        country,
        state,
        phone
      },
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice
    });

    if (paymentMethod === 'cash') {
      // For cash on delivery
      order.isPaid = false;
      order.status = 'pending';

      await order.save();

      // Update product stock
      for (const item of cart.items) {
        const product = await Product.findById(item.product._id);
        product.stock -= item.quantity;
        await product.save();
      }

      // Clear cart
      cart.items = [];
      await cart.save();

      // Send order confirmation email
      try {
        // Populate user details for the email
        const populatedOrder = await Order.findById(order._id).populate('user', 'name email');
        await sendOrderConfirmationEmail(req.user.email, populatedOrder);
      } catch (emailError) {
        console.error('Error sending order confirmation email:', emailError);
        // Continue even if email fails
      }

      return res.status(200).json({
        success: true,
        orderId: order._id,
        paymentMethod: 'cash'
      });
    } else if (paymentMethod === 'razorpay') {
      // For Razorpay payment
      await order.save();

      // Create Razorpay order
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalPrice * 100), // Amount in paise
        currency: 'INR',
        receipt: order._id.toString(),
        payment_capture: 1
      });

      return res.status(200).json({
        success: true,
        orderId: order._id,
        razorpayOrderId: razorpayOrder.id,
        amount: Math.round(totalPrice * 100),
        currency: 'INR',
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone || '',
        paymentMethod: 'razorpay'
      });
    } else {
      return res.status(400).json({ error: 'Invalid payment method' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Verify Razorpay payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      orderId
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({ error: 'Payment verification failed' });
    }

    // Update order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.paymentResult = {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      status: 'completed',
      email_address: req.user.email
    };

    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'processing';

    await order.save();

    // Create transaction record
    const transaction = new Transaction({
      order: order._id,
      user: req.user._id,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      signature: razorpay_signature,
      amount: order.totalPrice,
      status: 'captured',
      method: 'razorpay',
      notes: 'Payment completed successfully'
    });

    await transaction.save();

    // Update product stock
    const cart = await Cart.findOne({ user: req.user._id });

    for (const item of cart.items) {
      const product = await Product.findById(item.product);

      // Handle variants if product has them
      if (product.hasVariants) {
        // Logic for updating variant stock would go here
        // This would require passing variant information with the order
      } else {
        product.stock -= item.quantity;
      }

      await product.save();
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    // Get payment details from Razorpay for complete information
    try {
      const paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);

      // Update transaction with additional details if needed
      if (paymentDetails) {
        transaction.method = paymentDetails.method || 'razorpay';
        transaction.notes = `Payment made using ${paymentDetails.method || 'razorpay'}`;
        await transaction.save();
      }
    } catch (paymentError) {
      console.error('Error fetching payment details:', paymentError);
      // Continue even if this fails
    }

    // Send order confirmation email
    try {
      // Populate user details for the email
      const populatedOrder = await Order.findById(order._id).populate('user', 'name email');
      await sendOrderConfirmationEmail(req.user.email, populatedOrder);
    } catch (emailError) {
      console.error('Error sending order confirmation email:', emailError);
      // Continue even if email fails
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      orderId: order._id,
      transactionId: transaction._id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get order success page
exports.getOrderSuccess = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/');
    }

    // Check if order belongs to user
    if (order.user.toString() !== req.user._id.toString()) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/');
    }

    res.render('order-success', {
      title: 'Order Success',
      order
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving order');
    res.redirect('/');
  }
};

// Get user orders
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.render('user/orders', {
      title: 'My Orders',
      orders
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving orders');
    res.redirect('/');
  }
};

// Get single order details
exports.getOrderDetails = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/orders');
    }

    // Check if order belongs to user or user is admin
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/orders');
    }

    res.render('user/order-details', {
      title: `Order #${order._id}`,
      order
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving order details');
    res.redirect('/orders');
  }
};
