const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { isAuthenticated } = require('../middleware/auth');

// Get cart
router.get('/cart', isAuthenticated, cartController.getCart);

// Add to cart
router.post('/cart/add', isAuthenticated, cartController.addToCart);

// Buy now
router.post('/cart/buy-now', isAuthenticated, cartController.buyNow);

// Update cart item
router.post('/cart/update', isAuthenticated, cartController.updateCartItem);

// Remove item from cart
router.get('/cart/remove/:productId', isAuthenticated, cartController.removeCartItem);

// Clear cart
router.get('/cart/clear', isAuthenticated, cartController.clearCart);

module.exports = router;
