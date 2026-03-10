const Product = require('../models/Product');
const Category = require('../models/Category');
const productController = require('./productController');

// Get home page
exports.getHomePage = async (req, res) => {
  try {
    // Get featured products, new arrivals, and top rated products
    const { featuredProducts, newArrivals, topRated } = await productController.getFeaturedProducts();

    // Get categories
    const categories = await Category.find().limit(6);

    res.render('home', {
      title: 'Home',
      featuredProducts,
      newArrivals,
      topRated,
      categories
    });
  } catch (error) {
    console.error(error);
    res.render('home', {
      title: 'Home',
      featuredProducts: [],
      newArrivals: [],
      topRated: [],
      categories: []
    });
  }
};

// Get about page
exports.getAboutPage = (req, res) => {
  res.render('about', {
    title: 'About Us'
  });
};

// Get terms and conditions page
exports.getTermsPage = (req, res) => {
  res.render('terms', {
    title: 'Terms and Conditions'
  });
};

// Get privacy policy page
exports.getPrivacyPage = (req, res) => {
  res.render('privacy', {
    title: 'Privacy Policy'
  });
};

// Get refund policy page
exports.getRefundPage = (req, res) => {
  res.render('refund', {
    title: 'Cancellation and Refund Policy'
  });
};

// Get shipping policy page
exports.getShippingPage = (req, res) => {
  res.render('shipping', {
    title: 'Shipping and Delivery Policy'
  });
};
