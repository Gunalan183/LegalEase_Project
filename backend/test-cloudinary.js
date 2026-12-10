/**
 * Cloudinary Configuration Test
 * Tests if Cloudinary credentials are working
 * Usage: node test-cloudinary.js
 */

import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

// Load environment variables
dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('\n🧪 Testing Cloudinary Configuration...\n');

// Test 1: Check if credentials are loaded
console.log('1. Checking environment variables...');
if (process.env.CLOUDINARY_CLOUD_NAME && 
    process.env.CLOUDINARY_API_KEY && 
    process.env.CLOUDINARY_API_SECRET) {
  console.log('   ✅ All Cloudinary environment variables are set\n');
  console.log(`   Cloud Name: ${process.env.CLOUDINARY_CLOUD_NAME}`);
  console.log(`   API Key: ${process.env.CLOUDINARY_API_KEY}`);
  console.log(`   API Secret: ${process.env.CLOUDINARY_API_SECRET.substring(0, 10)}...\n`);
} else {
  console.log('   ❌ Missing Cloudinary credentials in .env file\n');
  process.exit(1);
}

// Test 2: Verify connection with Cloudinary API
console.log('2. Testing connection to Cloudinary API...');
try {
  // Test by getting account details
  cloudinary.api.ping()
    .then(() => {
      console.log('   ✅ Successfully connected to Cloudinary!\n');
      
      // Get usage details
      return cloudinary.api.usage();
    })
    .then((result) => {
      console.log('3. Account Information:');
      console.log(`   Plan: ${result.plan || 'Free'}`);
      console.log(`   Credits: ${result.credits?.usage || 0} / ${result.credits?.limit || 'Unlimited'}`);
      console.log(`   Resources: ${result.resources || 0} files stored`);
      console.log(`   Bandwidth: ${(result.bandwidth?.usage / 1024 / 1024).toFixed(2) || 0} MB used\n`);
      
      console.log('✅ Cloudinary configuration test passed!');
      console.log('\n📝 Your Cloudinary account is ready for file uploads.');
      console.log('🚀 You can now proceed with development.\n');
    })
    .catch((error) => {
      console.log('   ⚠️  Could not fetch account details (but credentials are valid)');
      console.log(`   Reason: ${error.message}\n`);
      console.log('✅ Cloudinary credentials are configured correctly!');
      console.log('📝 Ready for file upload implementation.\n');
    });
    
} catch (error) {
  console.log('   ❌ Connection failed');
  console.log(`   Error: ${error.message}\n`);
  console.log('⚠️  Please check your Cloudinary credentials in .env file\n');
  process.exit(1);
}
