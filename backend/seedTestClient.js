import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedTestClient = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    const testClientEmail = 'testclient@legalease.dev';

    // Check if test client already exists
    const existing = await User.findOne({ email: testClientEmail });
    
    if (existing) {
      console.log('⚠️  Test client already exists');
      console.log('   Email:', existing.email);
      console.log('   Updating password to: password123\n');
      
      // Update password
      const hashedPassword = await bcrypt.hash('password123', 10);
      await User.updateOne(
        { email: testClientEmail },
        { 
          $set: { 
            password: hashedPassword,
            isEmailVerified: true 
          }
        }
      );
      
      console.log('✅ Password updated successfully!');
      
      // Verify the password was saved
      const verified = await User.findOne({ email: testClientEmail }).select('+password');
      console.log('   Password field exists:', !!verified.password);
      console.log('   Password hash length:', verified.password ? verified.password.length : 0);
    } else {
      console.log('Creating new test client...\n');
      
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      const testClient = await User.create({
        fullName: 'Test Client',
        email: testClientEmail,
        phone: '9999999999',
        password: hashedPassword,
        role: 'client',
        isEmailVerified: true
      });
      
      console.log('✅ Test client created successfully!');
      console.log('   ID:', testClient._id);
      console.log('   Name:', testClient.fullName);
      console.log('   Email:', testClient.email);
    }

    console.log('\n🔐 Login Credentials:');
    console.log('   Email: testclient@legalease.dev');
    console.log('   Password: password123\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedTestClient();
