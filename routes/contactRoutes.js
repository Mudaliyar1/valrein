const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// Contact page
router.get('/contact', contactController.getContactPage);

// Submit contact form
router.post('/contact', contactController.submitContact);

module.exports = router;
