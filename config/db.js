const mongoose = require('mongoose');
const dns = require('dns');
const { promisify } = require('util');
require('dotenv').config();

// Configure DNS to use Google's public DNS for MongoDB connectivity
dns.setServers(['8.8.8.8', '8.8.4.4']);
dns.setDefaultResultOrder('ipv4first');

const connectDB = async () => {
  const maxRetries = 5;
  let retries = 0;

  const connect = async () => {
    try {
      if (!process.env.MONGODB_URI) {
        console.error('❌ Error: MONGODB_URI environment variable is not set');
        console.log('Available env vars:', Object.keys(process.env).filter(k => k.includes('MONGO') || k.includes('DB')));
        throw new Error('Missing MONGODB_URI');
      }

      console.log('🔄 Attempting MongoDB connection...');
      console.log('📍 URI:', process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@'));
      
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        retryWrites: true,
        w: 'majority',
        family: 4 // Force IPv4
      });
      
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      console.log(`📊 Database: ${conn.connection.db.databaseName}`);
      return conn;
    } catch (error) {
      retries++;
      console.error(`❌ Connection attempt ${retries}/${maxRetries} failed:`, error.code || error.message);
      
      if (retries < maxRetries) {
        const waitTime = 3000 * retries; // Increase wait time with each retry
        console.log(`⏳ Retrying in ${waitTime/1000}s...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        return connect();
      } else {
        console.error('❌ Failed to connect to MongoDB after multiple retries');
        console.error('\n📋 Troubleshooting:');
        console.error('1. Check MongoDB URI in .env file');
        console.error('2. Verify MongoDB cluster is running');
        console.error('3. Your network DNS is not resolving MongoDB host');
        console.error('4. In MongoDB Atlas, add your IP to IP whitelist');
        console.error('5. Try accessing: https://cloud.mongodb.com/\n');
        throw error;
      }
    }
  };

  return connect();
};

module.exports = connectDB;
