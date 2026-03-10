const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated } = require('../middleware/auth');

// Checkout page
router.get('/checkout', isAuthenticated, orderController.getCheckout);

// Create order
router.post('/order/create', isAuthenticated, orderController.createOrder);

// Verify payment
router.post('/order/verify-payment', isAuthenticated, orderController.verifyPayment);

// Order success page
router.get('/order/success/:id', isAuthenticated, orderController.getOrderSuccess);

// User orders
router.get('/orders', isAuthenticated, orderController.getUserOrders);

// Order details
router.get('/order/:id', isAuthenticated, orderController.getOrderDetails);

module.exports = router;
