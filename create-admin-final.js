require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

// Admin credentials
const adminUser = {
  name: 'Admin User',
  email: 'admin@valrein.com',
  password: 'admin123456',
  role: 'admin'
};

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // First, delete any existing admin user with this email
      await User.deleteOne({ email: adminUser.email });
      console.log('Removed existing admin user (if any)');
      
      // Create new admin user using the User model
      // This will trigger the pre-save hook to hash the password
      const newAdmin = new User({
        name: adminUser.name,
        email: adminUser.email,
        password: adminUser.password,
        role: adminUser.role
      });
      
      await newAdmin.save();
      
      console.log('Admin user created successfully');
      console.log('Admin Login Details:');
      console.log('Email:', adminUser.email);
      console.log('Password:', adminUser.password);
      
      mongoose.disconnect();
    } catch (error) {
      console.error('Error creating admin user:', error);
      mongoose.disconnect();
    }
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  });
