require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // New admin credentials
      const adminEmail = 'admin@valrein.com';
      const plainPassword = 'admin123456';
      
      // Find existing admin or create new one
      let adminUser = await User.findOne({ email: adminEmail });
      
      if (adminUser) {
        console.log('Updating existing admin user');
        
        // Generate new password hash
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPassword, salt);
        
        // Update admin user
        adminUser.password = hashedPassword;
        adminUser.role = 'admin';
        
        await adminUser.save();
        console.log('Admin user updated successfully');
      } else {
        console.log('Creating new admin user');
        
        // Generate password hash
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPassword, salt);
        
        // Create new admin
        adminUser = new User({
          name: 'Admin User',
          email: adminEmail,
          password: hashedPassword,
          role: 'admin'
        });
        
        await adminUser.save();
        console.log('Admin user created successfully');
      }
      
      console.log('Admin Login Details:');
      console.log('Email:', adminEmail);
      console.log('Password:', plainPassword);
      
      // Test password verification
      const isMatch = await bcrypt.compare(plainPassword, adminUser.password);
      console.log('Password verification test:', isMatch ? 'PASSED' : 'FAILED');
      
      mongoose.disconnect();
    } catch (error) {
      console.error('Error:', error);
      mongoose.disconnect();
    }
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  });
