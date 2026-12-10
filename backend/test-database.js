/**
 * MongoDB Connection Test
 * Tests the database connection
 * Usage: node test-database.js
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

console.log('\n🧪 Testing MongoDB Connection...\n');

// Test connection
const testConnection = async () => {
  try {
    console.log('1. Checking MongoDB URI...');
    
    if (!process.env.MONGODB_URI) {
      console.log('   ❌ MONGODB_URI not found in .env file\n');
      process.exit(1);
    }
    
    // Hide password in display
    const uriDisplay = process.env.MONGODB_URI.replace(/:([^:@]+)@/, ':****@');
    console.log(`   ✅ URI loaded: ${uriDisplay}\n`);
    
    console.log('2. Connecting to MongoDB...');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('   ✅ Successfully connected to MongoDB!\n');
    console.log('3. Connection Details:');
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log(`   Port: ${conn.connection.port || 'N/A (Atlas)'}`);
    console.log(`   Ready State: ${conn.connection.readyState === 1 ? 'Connected' : 'Disconnected'}\n`);
    
    // Test a simple operation
    console.log('4. Testing database operations...');
    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`   Collections found: ${collections.length}`);
    
    if (collections.length > 0) {
      console.log('   Existing collections:');
      collections.forEach(col => console.log(`     - ${col.name}`));
    } else {
      console.log('   No collections yet (this is normal for a new database)');
    }
    
    console.log('\n✅ All database tests passed!');
    console.log('🚀 MongoDB Atlas is ready for use.\n');
    
    // Close connection
    await mongoose.connection.close();
    console.log('📡 Connection closed.\n');
    
  } catch (error) {
    console.log('   ❌ Connection failed!\n');
    console.log('Error Details:');
    console.log(`   ${error.message}\n`);
    
    if (error.message.includes('authentication')) {
      console.log('💡 Troubleshooting Tips:');
      console.log('   - Check username and password are correct');
      console.log('   - Verify database user has proper permissions in MongoDB Atlas');
      console.log('   - Make sure password doesn\'t contain special characters or is properly encoded\n');
    } else if (error.message.includes('network')) {
      console.log('💡 Troubleshooting Tips:');
      console.log('   - Check your internet connection');
      console.log('   - Verify IP address is whitelisted in MongoDB Atlas');
      console.log('   - Check if firewall is blocking the connection\n');
    }
    
    process.exit(1);
  }
};

// Run test
testConnection();
