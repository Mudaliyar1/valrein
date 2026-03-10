const Product = require('../models/Product');
const Category = require('../models/Category');

// Get all products with filtering
exports.getProducts = async (req, res) => {
  try {
    const pageSize = 12;
    const page = Number(req.query.page) || 1;
    
    // Build filter object
    const filter = {};
    
    // Category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }
    
    // Price range filter
    if (req.query.minPrice && req.query.maxPrice) {
      filter.price = { 
        $gte: Number(req.query.minPrice), 
        $lte: Number(req.query.maxPrice) 
      };
    } else if (req.query.minPrice) {
      filter.price = { $gte: Number(req.query.minPrice) };
    } else if (req.query.maxPrice) {
      filter.price = { $lte: Number(req.query.maxPrice) };
    }
    
    // Search filter
    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: 'i' };
    }
    
    // Sort options
    let sortOption = {};
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'price-low':
          sortOption = { price: 1 };
          break;
        case 'price-high':
          sortOption = { price: -1 };
          break;
        case 'newest':
          sortOption = { createdAt: -1 };
          break;
        case 'rating':
          sortOption = { rating: -1 };
          break;
        default:
          sortOption = { createdAt: -1 };
      }
    } else {
      sortOption = { createdAt: -1 };
    }
    
    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category')
      .sort(sortOption)
      .limit(pageSize)
      .skip(pageSize * (page - 1));
    
    const categories = await Category.find({});
    
    res.render('shop', {
      title: 'Shop',
      products,
      categories,
      page,
      pages: Math.ceil(count / pageSize),
      count,
      currentCategory: req.query.category || '',
      currentMinPrice: req.query.minPrice || '',
      currentMaxPrice: req.query.maxPrice || '',
      currentSort: req.query.sort || '',
      currentSearch: req.query.search || ''
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving products');
    res.redirect('/');
  }
};

// Get single product
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    
    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/shop');
    }
    
    // Get related products from same category
    const relatedProducts = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id }
    }).limit(4);
    
    res.render('product-detail', {
      title: product.name,
      product,
      relatedProducts
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error retrieving product');
    res.redirect('/shop');
  }
};

// Add product review
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/shop');
    }
    
    // Check if user already reviewed this product
    const alreadyReviewed = product.reviews.find(
      r => r.user.toString() === req.user._id.toString()
    );
    
    if (alreadyReviewed) {
      req.flash('error_msg', 'You have already reviewed this product');
      return res.redirect(`/product/${req.params.id}`);
    }
    
    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment
    };
    
    product.reviews.push(review);
    await product.save();
    
    req.flash('success_msg', 'Review added successfully');
    res.redirect(`/product/${req.params.id}`);
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error adding review');
    res.redirect(`/product/${req.params.id}`);
  }
};

// Get featured products for home page
exports.getFeaturedProducts = async (req, res) => {
  try {
    const featuredProducts = await Product.find({ featured: true }).limit(8);
    const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(8);
    const topRated = await Product.find().sort({ rating: -1 }).limit(8);
    
    return {
      featuredProducts,
      newArrivals,
      topRated
    };
  } catch (error) {
    console.error(error);
    return {
      featuredProducts: [],
      newArrivals: [],
      topRated: []
    };
  }
};
