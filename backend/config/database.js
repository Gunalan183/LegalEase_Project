import mongoose from 'mongoose';

/**
 * Connect to MongoDB database
 * Uses MongoDB URI from environment variables
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    
    // Provide helpful error messages
    if (error.message.includes('ECONNREFUSED') || error.message.includes('querySrv')) {
      console.error('💡 Network/DNS Error - Possible solutions:');
      console.error('   1. Check your internet connection');
      console.error('   2. Verify the MongoDB Atlas cluster is running');
      console.error('   3. Check if your IP is whitelisted in MongoDB Atlas');
      console.error('   4. Verify the connection string is correct');
      console.error('   5. Try again in a few moments (temporary network issue)');
    } else if (error.message.includes('authentication')) {
      console.error('💡 Authentication Error:');
      console.error('   - Check username and password in connection string');
      console.error('   - Verify database user exists in MongoDB Atlas');
    }
    
    console.error('\n⚠️  The app will continue, but database features won\'t work.');
    console.error('   Fix the connection and restart the server.\n');
    
    // Don't exit - allow app to run for other tests
    // process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('📡 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ Mongoose connection error: ${err}`);
});

mongoose.connection.on('disconnected', () => {
  console.log('📡 Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('🛑 MongoDB connection closed due to app termination');
  process.exit(0);
});

export default connectDB;
