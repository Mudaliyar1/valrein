const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');

// Forgot password
router.get('/forgot-password', passwordController.getForgotPassword);
router.post('/forgot-password', passwordController.sendOTP);

// Verify OTP
router.post('/verify-otp', passwordController.verifyOTP);

// Reset password
router.post('/reset-password', passwordController.resetPassword);

module.exports = router;
