const User = require('../models/User');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const DeletedUser = require('../models/DeletedUser');
const Order = require('../models/Order');
const passport = require('passport');
const bcrypt = require('bcryptjs');

// Check if Review model exists
let Review;
try {
  Review = require('../models/Review');
} catch (error) {
  console.log('Review model not found, skipping review deletion');
}

// Register a new user
exports.register = async (req, res) => {
  try {
    const { name, email, password, password2, phone } = req.body;
    let errors = [];

    // Check required fields
    if (!name || !email || !password || !password2) {
      errors.push({ msg: 'Please fill in all fields' });
    }

    // Check passwords match
    if (password !== password2) {
      errors.push({ msg: 'Passwords do not match' });
    }

    // Check password requirements
    if (password.length < 8) {
      errors.push({ msg: 'Password must be at least 8 characters' });
    }

    // Check for uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push({ msg: 'Password must contain at least one uppercase letter' });
    }

    // Check for number
    if (!/[0-9]/.test(password)) {
      errors.push({ msg: 'Password must contain at least one number' });
    }

    // Check for special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push({ msg: 'Password must contain at least one special character' });
    }

    if (errors.length > 0) {
      return res.render('register', {
        title: 'Register',
        errors,
        name,
        email,
        phone
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      errors.push({ msg: 'Email is already registered' });
      return res.render('register', {
        title: 'Register',
        errors,
        name,
        email,
        phone
      });
    }

    // Create new user
    const newUser = new User({
      name,
      email,
      password,
      phone
    });

    await newUser.save();
    req.flash('success_msg', 'You are now registered and can log in');
    res.redirect('/login');
  } catch (error) {
    console.error('Registration error:', error);

    // Provide more specific error message if possible
    let errorMsg = 'An error occurred during registration';
    if (error.name === 'ValidationError') {
      errorMsg = Object.values(error.errors).map(val => val.message).join(', ');
    } else if (error.code === 11000) {
      errorMsg = 'Email address is already registered';
    }

    req.flash('error_msg', errorMsg);
    return res.render('register', {
      title: 'Register',
      errors: [{ msg: errorMsg }],
      name: req.body.name || '',
      email: req.body.email || '',
      phone: req.body.phone || ''
    });
  }
};

// Login user
exports.login = (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
};

// Logout user
exports.logout = (req, res) => {
  req.logout(function(err) {
    if (err) { return next(err); }
    req.flash('success_msg', 'You are logged out');
    res.redirect('/login');
  });
};

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.render('user/profile', {
      user,
      title: 'My Profile'
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving profile');
    res.redirect('/');
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, street, city, state, postalCode, country } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      req.flash('error_msg', 'User not found');
      return res.redirect('/profile');
    }

    user.name = name;
    user.email = email;
    user.phone = phone;
    user.address = {
      street,
      city,
      state,
      postalCode,
      country
    };

    await user.save();

    req.flash('success_msg', 'Profile updated successfully');
    res.redirect('/profile');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating profile');
    res.redirect('/profile');
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      req.flash('error_msg', 'New passwords do not match');
      return res.redirect('/profile');
    }

    // Check password requirements
    let passwordErrors = [];

    if (newPassword.length < 8) {
      passwordErrors.push('Password must be at least 8 characters');
    }

    if (!/[A-Z]/.test(newPassword)) {
      passwordErrors.push('Password must contain at least one uppercase letter');
    }

    if (!/[0-9]/.test(newPassword)) {
      passwordErrors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) {
      passwordErrors.push('Password must contain at least one special character');
    }

    if (passwordErrors.length > 0) {
      req.flash('error_msg', passwordErrors.join('. '));
      return res.redirect('/profile');
    }

    const user = await User.findById(req.user.id);

    // Check if current password is correct
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      req.flash('error_msg', 'Current password is incorrect');
      return res.redirect('/profile');
    }

    // Update password
    user.password = newPassword;
    await user.save();

    req.flash('success_msg', 'Password changed successfully');
    res.redirect('/profile');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error changing password');
    res.redirect('/profile');
  }
};

// Delete user account
exports.deleteAccount = async (req, res) => {
  try {
    const { confirmUsername, deleteReason, otherReason } = req.body;

    // Get current user
    const user = await User.findById(req.user.id);

    // Check if username matches
    if (confirmUsername !== user.name) {
      req.flash('error_msg', 'Username does not match');
      return res.redirect('/profile');
    }

    // Calculate user statistics for admin records
    let orderCount = 0;
    let totalSpent = 0;

    try {
      // Get user's orders
      const orders = await Order.find({ user: req.user.id });
      orderCount = orders.length;

      // Calculate total spent
      totalSpent = orders.reduce((total, order) => total + order.totalPrice, 0);
    } catch (err) {
      console.log('Error calculating user statistics:', err);
    }

    // Determine deletion reason
    let reasonText = 'Not specified';
    if (deleteReason) {
      reasonText = deleteReason;
      if (deleteReason === 'other' && otherReason) {
        reasonText = otherReason;
      }
    }

    // Store deleted user data for admin records
    const deletedUser = new DeletedUser({
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      role: user.role,
      registeredAt: user.createdAt,
      deletionReason: reasonText,
      orderCount: orderCount,
      totalSpent: totalSpent,
      originalUserId: user._id
    });

    await deletedUser.save();

    // Find and delete user's cart
    await Cart.findOneAndDelete({ user: req.user.id });

    // Find and delete user's wishlist
    await Wishlist.findOneAndDelete({ user: req.user.id });

    // Find and delete user's reviews if the model exists
    if (Review) {
      await Review.deleteMany({ user: req.user.id });
    }

    // Note: We're not deleting orders as they may be needed for business records
    // But we can anonymize them if needed

    // Delete the user account
    await User.findByIdAndDelete(req.user.id);

    // Log the user out
    req.logout(function(err) {
      if (err) {
        console.error('Error during logout:', err);
      }

      req.flash('success_msg', 'Your account has been permanently deleted');
      res.redirect('/');
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    req.flash('error_msg', 'An error occurred while deleting your account');
    res.redirect('/profile');
  }
};
