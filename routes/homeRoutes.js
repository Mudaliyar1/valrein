const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

// Home page
router.get('/', homeController.getHomePage);

// About page
router.get('/about', homeController.getAboutPage);

// Terms and Conditions page
router.get('/terms', homeController.getTermsPage);

// Privacy Policy page
router.get('/privacy', homeController.getPrivacyPage);

// Refund Policy page
router.get('/refund', homeController.getRefundPage);

// Shipping Policy page
router.get('/shipping', homeController.getShippingPage);

module.exports = router;
