const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { isAuthenticated } = require('../middleware/auth');

// Shop page with all products
router.get('/shop', productController.getProducts);

// Product detail page
router.get('/product/:id', productController.getProduct);

// Add product review
router.post('/product/:id/review', isAuthenticated, productController.addReview);

module.exports = router;
