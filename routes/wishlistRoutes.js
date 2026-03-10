const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { isAuthenticated } = require('../middleware/auth');

// Get wishlist
router.get('/wishlist', isAuthenticated, wishlistController.getWishlist);

// Add to wishlist
router.post('/wishlist/add', isAuthenticated, wishlistController.addToWishlist);

// Remove from wishlist
router.get('/wishlist/remove/:productId', isAuthenticated, wishlistController.removeFromWishlist);

// Move to cart
router.get('/wishlist/move-to-cart/:productId', isAuthenticated, wishlistController.moveToCart);

module.exports = router;
