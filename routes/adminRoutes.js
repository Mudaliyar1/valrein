const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb('Error: Images only (jpeg, jpg, png, webp)!');
    }
  }
});

// Admin dashboard
router.get('/admin', isAdmin, adminController.getDashboard);
router.get('/admin/dashboard', isAdmin, adminController.getDashboard);

// Product management
router.get('/admin/products', isAdmin, adminController.getProducts);
router.get('/admin/products/add', isAdmin, adminController.getAddProduct);
router.post('/admin/products/add', isAdmin, upload.array('images', 5), adminController.addProduct);
router.get('/admin/products/edit/:id', isAdmin, adminController.getEditProduct);
router.post('/admin/products/edit/:id', isAdmin, upload.array('images', 5), adminController.updateProduct);
router.get('/admin/products/delete/:id', isAdmin, adminController.deleteProduct);

// Category management
router.get('/admin/categories', isAdmin, adminController.getCategories);
router.post('/admin/categories/add', isAdmin, upload.single('image'), adminController.addCategory);
router.post('/admin/categories/edit/:id', isAdmin, upload.single('image'), adminController.updateCategory);
router.get('/admin/categories/delete/:id', isAdmin, adminController.deleteCategory);

// Order management
router.get('/admin/orders', isAdmin, adminController.getOrders);
router.get('/admin/orders/:id', isAdmin, adminController.getOrderDetails);
router.post('/admin/orders/:id/status', isAdmin, adminController.updateOrderStatus);
router.post('/admin/orders/:id/shipping', isAdmin, adminController.updateShippingPrice);
router.get('/admin/orders/delete/:id', isAdmin, adminController.deleteOrder);

// User management
router.get('/admin/users', isAdmin, adminController.getUsers);
router.get('/admin/users/:id', isAdmin, adminController.getUserDetails);
router.post('/admin/users/:id/role', isAdmin, adminController.updateUserRole);
router.get('/admin/users/delete/:id', isAdmin, adminController.deleteUser);

// Deleted users management
router.get('/admin/deleted-users', isAdmin, adminController.getDeletedUsers);
router.get('/admin/deleted-users/:id', isAdmin, adminController.getDeletedUserDetails);

// Contact management
router.get('/admin/contacts', isAdmin, adminController.getContacts);
router.get('/admin/contacts/:id/status', isAdmin, adminController.updateContactStatus);
router.get('/admin/contacts/delete/:id', isAdmin, adminController.deleteContact);

// Payment management
router.get('/admin/payments', isAdmin, adminController.getPayments);
router.get('/admin/payments/:id', isAdmin, adminController.getPaymentDetails);
router.post('/admin/payments/:id/refund', isAdmin, adminController.processRefund);

module.exports = router;
