const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Contact = require('../models/Contact');
const DeletedUser = require('../models/DeletedUser');
const fs = require('fs');
const path = require('path');

// Dashboard
exports.getDashboard = async (req, res) => {
  try {
    // Get counts
    const userCount = await User.countDocuments();
    const productCount = await Product.countDocuments();
    const orderCount = await Order.countDocuments();
    const categoryCount = await Category.countDocuments();

    // Get recent orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');

    // Calculate total revenue
    const orders = await Order.find({ isPaid: true });
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

    // Get order status counts
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const processingOrders = await Order.countDocuments({ status: 'processing' });
    const shippedOrders = await Order.countDocuments({ status: 'shipped' });
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
    const cancelledOrders = await Order.countDocuments({ status: 'cancelled' });

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      userCount,
      productCount,
      orderCount,
      categoryCount,
      recentOrders,
      totalRevenue,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading dashboard');
    res.redirect('/admin');
  }
};

// Product Management
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category')
      .sort({ createdAt: -1 });

    res.render('admin/products', {
      title: 'Product Management',
      products
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving products');
    res.redirect('/admin');
  }
};

exports.getAddProduct = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.render('admin/add-product', {
      title: 'Add Product',
      categories
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading form');
    res.redirect('/admin/products');
  }
};

exports.addProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, featured, paymentMethod, hasVariants, variantTypes } = req.body;

    // Validate required fields
    if (!name || !description || !price || !category || !stock) {
      req.flash('error_msg', 'Please fill in all required fields');
      return res.redirect('/admin/products/add');
    }

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      req.flash('error_msg', 'Please upload at least one product image');
      return res.redirect('/admin/products/add');
    }

    // Process uploaded images
    const images = req.files.map(file => `/uploads/${file.filename}`);

    // Process variants if they exist
    let variants = [];
    let hasProductVariants = hasVariants === 'on';

    if (hasProductVariants && variantTypes) {
      // Convert variantTypes from form data to the correct format
      if (Array.isArray(variantTypes)) {
        variants = variantTypes.map(type => ({
          name: type.name,
          options: type.options.map(option => ({
            name: option.name,
            price: parseFloat(option.price) || 0,
            stock: parseInt(option.stock) || 0
          }))
        }));
      } else if (typeof variantTypes === 'object') {
        // Handle case when only one variant type is submitted
        variants = [{
          name: variantTypes.name,
          options: Array.isArray(variantTypes.options)
            ? variantTypes.options.map(option => ({
                name: option.name,
                price: parseFloat(option.price) || 0,
                stock: parseInt(option.stock) || 0
              }))
            : [{
                name: variantTypes.options.name,
                price: parseFloat(variantTypes.options.price) || 0,
                stock: parseInt(variantTypes.options.stock) || 0
              }]
        }];
      }
    }

    // Create new product
    const product = new Product({
      name,
      description,
      price,
      category,
      stock,
      featured: featured === 'on',
      paymentMethod,
      hasVariants: hasProductVariants,
      variants: variants,
      images
    });

    await product.save();

    req.flash('success_msg', 'Product added successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error adding product');
    res.redirect('/admin/products/add');
  }
};

exports.getEditProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/admin/products');
    }

    const categories = await Category.find().sort({ name: 1 });

    res.render('admin/edit-product', {
      title: 'Edit Product',
      product,
      categories
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving product');
    res.redirect('/admin/products');
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, featured, paymentMethod } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/admin/products');
    }

    // Update product fields
    product.name = name;
    product.description = description;
    product.price = price;
    product.category = category;
    product.stock = stock;
    product.featured = featured === 'on';
    product.paymentMethod = paymentMethod;

    // Process new images if uploaded
    if (req.files && req.files.length > 0) {
      // Delete old images from filesystem
      product.images.forEach(image => {
        const imagePath = path.join(__dirname, '../public', image);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      });

      // Add new images
      product.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    await product.save();

    req.flash('success_msg', 'Product updated successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating product');
    res.redirect(`/admin/products/edit/${req.params.id}`);
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/admin/products');
    }

    // Delete product images from filesystem
    product.images.forEach(image => {
      const imagePath = path.join(__dirname, '../public', image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    });

    await Product.deleteOne({ _id: req.params.id });

    req.flash('success_msg', 'Product deleted successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error deleting product');
    res.redirect('/admin/products');
  }
};

// Category Management
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.render('admin/categories', {
      title: 'Category Management',
      categories
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving categories');
    res.redirect('/admin');
  }
};

exports.addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validate required fields
    if (!name) {
      req.flash('error_msg', 'Category name is required');
      return res.redirect('/admin/categories');
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      req.flash('error_msg', 'Category already exists');
      return res.redirect('/admin/categories');
    }

    // Process image if uploaded
    let image = '';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    // Create new category
    const category = new Category({
      name,
      description,
      image
    });

    await category.save();

    req.flash('success_msg', 'Category added successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error adding category');
    res.redirect('/admin/categories');
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    const category = await Category.findById(req.params.id);

    if (!category) {
      req.flash('error_msg', 'Category not found');
      return res.redirect('/admin/categories');
    }

    // Check if name is being changed and if it already exists
    if (name !== category.name) {
      const existingCategory = await Category.findOne({ name });
      if (existingCategory) {
        req.flash('error_msg', 'Category name already exists');
        return res.redirect('/admin/categories');
      }
    }

    // Update category fields
    category.name = name;
    category.description = description;

    // Process new image if uploaded
    if (req.file) {
      // Delete old image from filesystem
      if (category.image) {
        const imagePath = path.join(__dirname, '../public', category.image);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }

      // Add new image
      category.image = `/uploads/${req.file.filename}`;
    }

    await category.save();

    req.flash('success_msg', 'Category updated successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating category');
    res.redirect('/admin/categories');
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      req.flash('error_msg', 'Category not found');
      return res.redirect('/admin/categories');
    }

    // Check if category is being used by products
    const productsUsingCategory = await Product.countDocuments({ category: req.params.id });

    if (productsUsingCategory > 0) {
      req.flash('error_msg', `Cannot delete category. It is being used by ${productsUsingCategory} products.`);
      return res.redirect('/admin/categories');
    }

    // Delete category image from filesystem
    if (category.image) {
      const imagePath = path.join(__dirname, '../public', category.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Category.deleteOne({ _id: req.params.id });

    req.flash('success_msg', 'Category deleted successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error deleting category');
    res.redirect('/admin/categories');
  }
};

// Order Management
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.render('admin/orders', {
      title: 'Order Management',
      orders
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving orders');
    res.redirect('/admin');
  }
};

exports.getOrderDetails = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/admin/orders');
    }

    res.render('admin/order-details', {
      title: `Order #${order._id}`,
      order
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving order details');
    res.redirect('/admin/orders');
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/admin/orders');
    }

    order.status = status;

    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    await order.save();

    req.flash('success_msg', 'Order status updated successfully');
    res.redirect(`/admin/orders/${req.params.id}`);
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating order status');
    res.redirect(`/admin/orders/${req.params.id}`);
  }
};

// Update shipping price
exports.updateShippingPrice = async (req, res) => {
  try {
    const { shippingPrice } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/admin/orders');
    }

    // Convert to number and validate
    const newShippingPrice = Number(shippingPrice);
    if (isNaN(newShippingPrice) || newShippingPrice < 0) {
      req.flash('error_msg', 'Invalid shipping price');
      return res.redirect(`/admin/orders/${req.params.id}`);
    }

    // Update shipping price
    order.shippingPrice = newShippingPrice;

    // Recalculate total price
    order.totalPrice = order.itemsPrice + order.taxPrice + newShippingPrice;

    await order.save();

    req.flash('success_msg', 'Shipping price updated successfully');
    res.redirect(`/admin/orders/${req.params.id}`);
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating shipping price');
    res.redirect(`/admin/orders/${req.params.id}`);
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/admin/orders');
    }

    await Order.deleteOne({ _id: req.params.id });

    req.flash('success_msg', 'Order deleted successfully');
    res.redirect('/admin/orders');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error deleting order');
    res.redirect('/admin/orders');
  }
};

// User Management
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.render('admin/users', {
      title: 'User Management',
      users
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving users');
    res.redirect('/admin');
  }
};

exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      req.flash('error_msg', 'User not found');
      return res.redirect('/admin/users');
    }

    // Get user's orders
    const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 });

    res.render('admin/user-details', {
      title: `User: ${user.name}`,
      user,
      orders
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving user details');
    res.redirect('/admin/users');
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      req.flash('error_msg', 'User not found');
      return res.redirect('/admin/users');
    }

    user.role = role;
    await user.save();

    req.flash('success_msg', 'User role updated successfully');
    res.redirect(`/admin/users/${req.params.id}`);
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating user role');
    res.redirect(`/admin/users/${req.params.id}`);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      req.flash('error_msg', 'User not found');
      return res.redirect('/admin/users');
    }

    // Check if user has orders
    const userOrders = await Order.countDocuments({ user: req.params.id });

    if (userOrders > 0) {
      req.flash('error_msg', `Cannot delete user. User has ${userOrders} orders.`);
      return res.redirect('/admin/users');
    }

    await User.deleteOne({ _id: req.params.id });

    req.flash('success_msg', 'User deleted successfully');
    res.redirect('/admin/users');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error deleting user');
    res.redirect('/admin/users');
  }
};

// Deleted Users Management
exports.getDeletedUsers = async (req, res) => {
  try {
    // Get query parameters for filtering
    const { search, sortBy, order, page = 1, limit = 10 } = req.query;

    // Build query
    let query = {};

    // Add search filter if provided
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { deletionReason: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Count total documents for pagination
    const totalDocs = await DeletedUser.countDocuments(query);

    // Calculate pagination
    const totalPages = Math.ceil(totalDocs / limit);
    const skip = (page - 1) * limit;

    // Determine sort order
    const sortOptions = {};
    if (sortBy) {
      sortOptions[sortBy] = order === 'asc' ? 1 : -1;
    } else {
      // Default sort by deletion date, newest first
      sortOptions.deletedAt = -1;
    }

    // Get deleted users with pagination and sorting
    const deletedUsers = await DeletedUser.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.render('admin/deleted-users', {
      title: 'Deleted Users',
      deletedUsers,
      currentPage: parseInt(page),
      totalPages,
      totalDocs,
      limit: parseInt(limit),
      search: search || '',
      sortBy: sortBy || 'deletedAt',
      order: order || 'desc'
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving deleted users');
    res.redirect('/admin/users');
  }
};

// Get deleted user details
exports.getDeletedUserDetails = async (req, res) => {
  try {
    const deletedUser = await DeletedUser.findById(req.params.id);

    if (!deletedUser) {
      req.flash('error_msg', 'Deleted user record not found');
      return res.redirect('/admin/deleted-users');
    }

    // Get user's orders if they exist
    let orders = [];
    try {
      orders = await Order.find({ user: deletedUser.originalUserId }).sort({ createdAt: -1 });
    } catch (err) {
      console.log('Error retrieving orders for deleted user:', err);
    }

    res.render('admin/deleted-user-details', {
      title: `Deleted User: ${deletedUser.name}`,
      deletedUser,
      orders
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving deleted user details');
    res.redirect('/admin/deleted-users');
  }
};

// Contact Management
exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });

    res.render('admin/contacts', {
      title: 'Contact Management',
      contacts
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving contacts');
    res.redirect('/admin');
  }
};

exports.updateContactStatus = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      req.flash('error_msg', 'Contact not found');
      return res.redirect('/admin/contacts');
    }

    contact.status = contact.status === 'pending' ? 'responded' : 'pending';
    await contact.save();

    req.flash('success_msg', 'Contact status updated successfully');
    res.redirect('/admin/contacts');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating contact status');
    res.redirect('/admin/contacts');
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      req.flash('error_msg', 'Contact not found');
      return res.redirect('/admin/contacts');
    }

    await Contact.deleteOne({ _id: req.params.id });

    req.flash('success_msg', 'Contact deleted successfully');
    res.redirect('/admin/contacts');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error deleting contact');
    res.redirect('/admin/contacts');
  }
};

// Payment Management
exports.getPayments = async (req, res) => {
  try {
    // Get transactions instead of orders for more detailed payment info
    const Transaction = require('../models/Transaction');

    const transactions = await Transaction.find()
      .populate('user', 'name email')
      .populate('order')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalRevenue = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    const successfulTransactions = transactions.filter(t => t.status === 'captured').length;
    const failedTransactions = transactions.filter(t => t.status === 'failed').length;
    const refundedTransactions = transactions.filter(t => t.refundStatus !== 'none').length;

    res.render('admin/payments', {
      title: 'Payment Management',
      transactions,
      totalRevenue,
      successfulTransactions,
      failedTransactions,
      refundedTransactions
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving payments');
    res.redirect('/admin');
  }
};

// Get payment details
exports.getPaymentDetails = async (req, res) => {
  try {
    const Transaction = require('../models/Transaction');

    const transaction = await Transaction.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('order');

    if (!transaction) {
      req.flash('error_msg', 'Transaction not found');
      return res.redirect('/admin/payments');
    }

    // Get payment details from Razorpay
    let paymentDetails = null;
    try {
      paymentDetails = await razorpay.payments.fetch(transaction.paymentId);
    } catch (paymentError) {
      console.error('Error fetching payment details from Razorpay:', paymentError);
    }

    res.render('admin/payment-details', {
      title: 'Payment Details',
      transaction,
      paymentDetails
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving payment details');
    res.redirect('/admin/payments');
  }
};

// Process refund
exports.processRefund = async (req, res) => {
  try {
    const Transaction = require('../models/Transaction');
    const { amount, notes } = req.body;

    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      req.flash('error_msg', 'Transaction not found');
      return res.redirect('/admin/payments');
    }

    // Process refund through Razorpay
    const refundAmount = amount ? parseInt(amount) * 100 : transaction.amount * 100; // Convert to paise

    const refund = await razorpay.payments.refund(transaction.paymentId, {
      amount: refundAmount,
      notes: {
        reason: notes || 'Refund requested by admin'
      }
    });

    // Update transaction record
    transaction.refundId = refund.id;
    transaction.refundAmount = refundAmount / 100; // Convert back to rupees for storage
    transaction.refundStatus = refundAmount === transaction.amount * 100 ? 'full' : 'partial';
    transaction.notes = `${transaction.notes || ''} | Refunded: ₹${refundAmount / 100} - ${notes || 'No reason provided'}`;
    transaction.updatedAt = Date.now();

    await transaction.save();

    req.flash('success_msg', 'Refund processed successfully');
    res.redirect(`/admin/payments/${transaction._id}`);
  } catch (error) {
    console.error(error);
    req.flash('error_msg', `Error processing refund: ${error.message}`);
    res.redirect(`/admin/payments/${req.params.id}`);
  }
};
