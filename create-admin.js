require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

// Admin credentials
const adminUser = {
  name: 'Admin User',
  email: 'admin@valrein.com',
  password: 'admin123',
  role: 'admin'
};

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Check if admin already exists
      const existingAdmin = await User.findOne({ email: adminUser.email });
      
      if (existingAdmin) {
        console.log('Admin user already exists');
        mongoose.disconnect();
        return;
      }
      
      // Create new admin user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminUser.password, salt);
      
      const newAdmin = new User({
        name: adminUser.name,
        email: adminUser.email,
        password: hashedPassword,
        role: adminUser.role
      });
      
      await newAdmin.save();
      console.log('Admin user created successfully');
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
