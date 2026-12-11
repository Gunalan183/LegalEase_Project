import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Lawyer from './models/Lawyer.js';

dotenv.config();

const checkLawyer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected\n');

    const lawyerId = '6b1ada7fd00b6087b60a44cc';
    
    // Try to find by _id (Lawyer profile ID)
    const lawyerById = await Lawyer.findById(lawyerId).populate('userId');
    
    if (lawyerById) {
      console.log('✅ Found lawyer by Lawyer Profile ID:');
      console.log('   Lawyer _id:', lawyerById._id);
      console.log('   Name:', lawyerById.userId?.fullName);
      console.log('   User _id:', lawyerById.userId?._id);
    } else {
      console.log('❌ Lawyer profile ID not found:', lawyerId);
    }

    console.log('\n📋 All lawyers in database:');
    const allLawyers = await Lawyer.find({}).populate('userId');
    allLawyers.forEach(l => {
      console.log(`   - ${l.userId?.fullName}`);
      console.log(`     Lawyer Profile ID: ${l._id}`);
      console.log(`     User ID: ${l.userId?._id}`);
      console.log(`     Status: ${l.verificationStatus}\n`);
    });

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkLawyer();
