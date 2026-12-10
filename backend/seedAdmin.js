/**
 * Admin User Seed Script
 * Creates an initial admin user for the system
 * Usage: node seedAdmin.js
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import connectDB from './config/database.js';

// Load environment variables
dotenv.config();

// Admin credentials
const adminData = {
  fullName: 'Admin User',
  email: 'admin@legalease.com',
  phone: '9999999999',
  password: 'Admin@123',
  role: 'admin',
  isVerified: true,
  isActive: true
};

/**
 * Seed admin user
 */
const seedAdmin = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('\n🌱 Seeding admin user...\n');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log(`📧 Email: ${existingAdmin.email}`);
      console.log(`👤 Name: ${existingAdmin.fullName}`);
      console.log(`🆔 ID: ${existingAdmin._id}\n`);
      console.log('💡 If you need to reset the password, delete this user first.\n');
      process.exit(0);
    }
    
    // Create admin user
    const admin = await User.create(adminData);
    
    console.log('✅ Admin user created successfully!\n');
    console.log('📋 Admin Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📧 Email:    ${admin.email}`);
    console.log(`🔑 Password: ${adminData.password}`);
    console.log(`👤 Name:     ${admin.fullName}`);
    console.log(`📞 Phone:    ${admin.phone}`);
    console.log(`🆔 ID:       ${admin._id}`);
    console.log(`👑 Role:     ${admin.role}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('⚠️  IMPORTANT: Change the password after first login!\n');
    console.log('🚀 You can now login to the admin dashboard.\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
    process.exit(1);
  }
};

// Run the seed function
seedAdmin();
