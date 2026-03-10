require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Test email
      const testEmail = 'test@example.com';
      
      // Check if test user exists
      let user = await User.findOne({ email: testEmail });
      
      if (!user) {
        // Create test user if it doesn't exist
        user = new User({
          name: 'Test User',
          email: testEmail,
          password: 'password123'
        });
        
        await user.save();
        console.log('Test user created');
      }
      
      console.log('Original user:', {
        email: user.email,
        passwordHash: user.password.substring(0, 15) + '...'
      });
      
      // Test password verification
      const originalPassword = 'password123';
      const isOriginalMatch = await bcrypt.compare(originalPassword, user.password);
      console.log(`Original password verification: ${isOriginalMatch ? 'SUCCESS' : 'FAILED'}`);
      
      // Simulate password reset
      const newPassword = 'newpassword123';
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      
      // Update user with new password using findOneAndUpdate
      const updatedUser = await User.findOneAndUpdate(
        { email: testEmail },
        { password: hashedPassword },
        { new: true }
      );
      
      console.log('Updated user:', {
        email: updatedUser.email,
        passwordHash: updatedUser.password.substring(0, 15) + '...'
      });
      
      // Test new password verification
      const isNewMatch = await bcrypt.compare(newPassword, updatedUser.password);
      console.log(`New password verification: ${isNewMatch ? 'SUCCESS' : 'FAILED'}`);
      
      // Test using the matchPassword method
      const isMethodMatch = await updatedUser.matchPassword(newPassword);
      console.log(`matchPassword method verification: ${isMethodMatch ? 'SUCCESS' : 'FAILED'}`);
      
      // Fetch the user again to ensure changes are persisted
      const refetchedUser = await User.findOne({ email: testEmail });
      const isRefetchedMatch = await bcrypt.compare(newPassword, refetchedUser.password);
      console.log(`Refetched user password verification: ${isRefetchedMatch ? 'SUCCESS' : 'FAILED'}`);
      
      mongoose.disconnect();
      console.log('Test completed');
    } catch (error) {
      console.error('Error:', error);
      mongoose.disconnect();
    }
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  });
