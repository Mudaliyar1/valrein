const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated, isGuest } = require('../middleware/auth');

// Register page
router.get('/register', isGuest, (req, res) => {
  res.render('register', {
    title: 'Register'
  });
});

// Register user
router.post('/register', isGuest, userController.register);

// Login page
router.get('/login', isGuest, (req, res) => {
  res.render('login', {
    title: 'Login'
  });
});

// Login user
router.post('/login', isGuest, userController.login);

// Logout user
router.get('/logout', isAuthenticated, userController.logout);

// Profile page
router.get('/profile', isAuthenticated, userController.getProfile);

// Update profile
router.post('/profile', isAuthenticated, userController.updateProfile);

// Change password
router.post('/change-password', isAuthenticated, userController.changePassword);

// Delete account
router.post('/delete-account', isAuthenticated, userController.deleteAccount);

module.exports = router;
