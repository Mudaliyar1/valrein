const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get cart
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price images stock paymentMethod'
    });

    if (!cart) {
      cart = { items: [] };
    }

    // Check if any product is online payment only
    const hasOnlineOnlyProducts = cart.items && cart.items.some(item =>
      item.product && item.product.paymentMethod === 'online'
    );

    // Check if any product is cash payment only
    const hasCashOnlyProducts = cart.items && cart.items.some(item =>
      item.product && item.product.paymentMethod === 'cash'
    );

    res.render('cart', {
      title: 'Shopping Cart',
      cart,
      hasOnlineOnlyProducts,
      hasCashOnlyProducts
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving cart');
    res.redirect('/');
  }
};

// Buy now - Add to cart and redirect to checkout
exports.buyNow = async (req, res) => {
  try {
    // Get the productId from the hidden input field
    let { productId, quantity } = req.body;

    // Log the received data for debugging
    console.log('Buy Now - Request Body:', req.body);

    // Ensure productId is a string, not an array
    if (Array.isArray(productId)) {
      productId = productId[0];
    }

    // Validate product ID
    if (!productId) {
      req.flash('error_msg', 'Product ID is missing');
      return res.redirect('/shop');
    }

    // Find product
    const product = await Product.findById(productId);

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/shop');
    }

    // Check stock
    if (product.stock < 1) {
      req.flash('error_msg', 'Product is out of stock');
      return res.redirect(`/product/${productId}`);
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: []
      });
    } else {
      // Clear existing cart items
      cart.items = [];
    }

    // Add product to cart
    cart.items.push({
      product: productId,
      quantity: parseInt(quantity) || 1
    });

    await cart.save();

    // Redirect to checkout
    res.redirect('/checkout');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error processing your request');
    res.redirect('/shop');
  }
};

// Add to cart
exports.addToCart = async (req, res) => {
  try {
    // Get the productId from the form
    let { productId, quantity } = req.body;

    // Log the received data for debugging
    console.log('Add to Cart - Request Body:', req.body);

    // Ensure productId is a string, not an array
    if (Array.isArray(productId)) {
      productId = productId[0];
    }

    // Validate product ID
    if (!productId) {
      req.flash('error_msg', 'Product ID is missing');
      return res.redirect('/shop');
    }

    const product = await Product.findById(productId);

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/shop');
    }

    // Check if quantity is valid
    const qty = parseInt(quantity) || 1;
    if (qty <= 0) {
      req.flash('error_msg', 'Quantity must be at least 1');
      return res.redirect(`/product/${productId}`);
    }

    // Check if product is in stock
    if (product.stock < qty) {
      req.flash('error_msg', 'Not enough stock available');
      return res.redirect(`/product/${productId}`);
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      // Create new cart if it doesn't exist
      cart = new Cart({
        user: req.user._id,
        items: [{ product: productId, quantity: qty }]
      });
    } else {
      // Check if product already exists in cart
      const itemIndex = cart.items.findIndex(item =>
        item.product.toString() === productId
      );

      if (itemIndex > -1) {
        // Update quantity if product exists
        cart.items[itemIndex].quantity += qty;

        // Check if new quantity exceeds stock
        if (cart.items[itemIndex].quantity > product.stock) {
          cart.items[itemIndex].quantity = product.stock;
          req.flash('warning_msg', 'Quantity adjusted to available stock');
        }
      } else {
        // Add new item if product doesn't exist in cart
        cart.items.push({ product: productId, quantity: qty });
      }

      cart.updatedAt = Date.now();
    }

    await cart.save();
    req.flash('success_msg', 'Product added to cart');
    res.redirect('/cart');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error adding to cart');
    res.redirect('/shop');
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = parseInt(quantity);

    if (qty <= 0) {
      req.flash('error_msg', 'Quantity must be at least 1');
      return res.redirect('/cart');
    }

    const product = await Product.findById(productId);
    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/cart');
    }

    // Check if product is in stock
    if (product.stock < qty) {
      req.flash('error_msg', 'Not enough stock available');
      return res.redirect('/cart');
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      req.flash('error_msg', 'Cart not found');
      return res.redirect('/cart');
    }

    const itemIndex = cart.items.findIndex(item =>
      item.product.toString() === productId
    );

    if (itemIndex === -1) {
      req.flash('error_msg', 'Item not found in cart');
      return res.redirect('/cart');
    }

    cart.items[itemIndex].quantity = qty;
    cart.updatedAt = Date.now();

    await cart.save();
    req.flash('success_msg', 'Cart updated');
    res.redirect('/cart');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating cart');
    res.redirect('/cart');
  }
};

// Remove item from cart
exports.removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      req.flash('error_msg', 'Cart not found');
      return res.redirect('/cart');
    }

    cart.items = cart.items.filter(item =>
      item.product.toString() !== productId
    );

    cart.updatedAt = Date.now();

    await cart.save();
    req.flash('success_msg', 'Item removed from cart');
    res.redirect('/cart');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error removing item from cart');
    res.redirect('/cart');
  }
};

// Clear cart
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      req.flash('error_msg', 'Cart not found');
      return res.redirect('/cart');
    }

    cart.items = [];
    cart.updatedAt = Date.now();

    await cart.save();
    req.flash('success_msg', 'Cart cleared');
    res.redirect('/cart');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error clearing cart');
    res.redirect('/cart');
  }
};
