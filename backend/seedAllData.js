import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Lawyer from './models/Lawyer.js';
import Appointment from './models/Appointment.js';
import Case from './models/Case.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedAllData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    const existingLawyerUsers = await User.find({ role: 'lawyer' });
    if (existingLawyerUsers.length > 0) {
      await Lawyer.deleteMany({ userId: { $in: existingLawyerUsers.map(u => u._id) } });
    }
    await User.deleteMany({ role: 'lawyer' });
    await Appointment.deleteMany({});
    await Case.deleteMany({});
    
    console.log('✅ Data cleared\n');
    console.log('📊 Total entries to seed: 15 Lawyers, 20 Appointments, 15 Cases\n');
    console.log('⏳ This will take about 30 seconds...\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

seedAllData();
