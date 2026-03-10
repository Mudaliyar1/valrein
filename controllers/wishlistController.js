const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// Get wishlist
exports.getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'products.product',
      select: 'name price images stock'
    });

    if (!wishlist) {
      wishlist = { products: [] };
    }

    res.render('user/wishlist', {
      title: 'My Wishlist',
      wishlist
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving wishlist');
    res.redirect('/');
  }
};

// Add to wishlist
exports.addToWishlist = async (req, res) => {
  try {
    // Get the productId from the form
    let { productId } = req.body;

    // Log the received data for debugging
    console.log('Add to Wishlist - Request Body:', req.body);

    // Ensure productId is a string, not an array
    if (Array.isArray(productId)) {
      productId = productId[0];
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/shop');
    }

    // Find user's wishlist or create new one
    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = new Wishlist({
        user: req.user._id,
        products: []
      });
    }

    // Check if product is already in wishlist
    const isProductInWishlist = wishlist.products.some(item =>
      item.product.toString() === productId
    );

    if (isProductInWishlist) {
      req.flash('info_msg', 'Product is already in your wishlist');
    } else {
      // Add product to wishlist
      wishlist.products.push({
        product: productId
      });

      await wishlist.save();
      req.flash('success_msg', 'Product added to wishlist');
    }

    // Redirect based on referer
    const referer = req.headers.referer;
    if (referer && referer.includes('/product/')) {
      res.redirect(referer);
    } else {
      res.redirect('/wishlist');
    }
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error adding to wishlist');
    res.redirect('/shop');
  }
};

// Remove from wishlist
exports.removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    // Find user's wishlist
    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      req.flash('error_msg', 'Wishlist not found');
      return res.redirect('/wishlist');
    }

    // Remove product from wishlist
    wishlist.products = wishlist.products.filter(item =>
      item.product.toString() !== productId
    );

    await wishlist.save();

    req.flash('success_msg', 'Product removed from wishlist');
    res.redirect('/wishlist');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error removing from wishlist');
    res.redirect('/wishlist');
  }
};

// Move to cart
exports.moveToCart = async (req, res) => {
  try {
    const { productId } = req.params;

    // Add to cart
    const cartController = require('./cartController');
    req.body.productId = productId;
    req.body.quantity = 1;

    // Add to cart without using the controller directly
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: []
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/wishlist');
    }

    // Check if product is already in cart
    const existingItem = cart.items.find(item =>
      item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.items.push({
        product: productId,
        quantity: 1
      });
    }

    await cart.save();

    // Remove from wishlist
    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (wishlist) {
      wishlist.products = wishlist.products.filter(item =>
        item.product.toString() !== productId
      );

      await wishlist.save();
    }

    req.flash('success_msg', 'Product moved to cart');
    res.redirect('/cart');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error moving product to cart');
    res.redirect('/wishlist');
  }
};
