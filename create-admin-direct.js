require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dns = require('dns');

// Configure DNS to use Google's public DNS for MongoDB connectivity
dns.setServers(['8.8.8.8', '8.8.4.4']);
dns.setDefaultResultOrder('ipv4first');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  retryWrites: true,
  w: 'majority',
  family: 4
})
  .then(async () => {
    console.log('✅ MongoDB Connected');
    
    try {
      // Admin credentials
      const adminEmail = 'admin@valrein.com';
      const plainPassword = 'admin123456';
      
      // Generate password hash manually
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(plainPassword, salt);
      
      // Access the User collection directly
      const User = mongoose.connection.collection('users');
      
      // Check if admin exists
      const existingAdmin = await User.findOne({ email: adminEmail });
      
      if (existingAdmin) {
        // Update admin
        await User.updateOne(
          { email: adminEmail },
          { 
            $set: { 
              password: hashedPassword,
              role: 'admin'
            } 
          }
        );
        console.log('✅ Admin user updated successfully');
      } else {
        // Create new admin
        await User.insertOne({
          name: 'Admin User',
          email: adminEmail,
          password: hashedPassword,
          role: 'admin',
          createdAt: new Date()
        });
        console.log('✅ Admin user created successfully');
      }
      
      console.log('\n📋 Admin Login Details:');
      console.log('─'.repeat(40));
      console.log('Email:', adminEmail);

      console.log('Password:', plainPassword);
      console.log('─'.repeat(40));
      console.log('\n🌐 Admin URL: http://localhost:3000/admin');
      
      mongoose.disconnect();
    } catch (error) {
      console.error('❌ Error:', error);
      mongoose.disconnect();
    }
  })
  .catch(err => {
    console.error('❌ Error connecting to MongoDB:', err);
  });
