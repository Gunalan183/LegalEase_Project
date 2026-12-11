import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Lawyer from './models/Lawyer.js';
import Appointment from './models/Appointment.js';

dotenv.config();

const testBooking = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    // Find a verified lawyer
    const lawyer = await Lawyer.findOne({ verificationStatus: 'verified' }).populate('userId');
    
    if (!lawyer) {
      console.log('❌ No verified lawyers found. Run seedLawyers.js first.');
      process.exit(1);
    }

    console.log('📋 Found Lawyer:');
    console.log('  - Name:', lawyer.userId.fullName);
    console.log('  - User ID:', lawyer.userId._id);
    console.log('  - Lawyer Profile ID:', lawyer._id);
    console.log('  - Consultation Fee:', lawyer.consultationFee);
    console.log('  - Availability Days:', lawyer.availability?.days || 'Not set');
    console.log('  - Time Slots:', lawyer.availability?.timeSlots?.length || 0);
    
    if (lawyer.availability?.timeSlots?.length > 0) {
      console.log('  - First Time Slot:', lawyer.availability.timeSlots[0]);
    }

    // Find a client user
    const client = await User.findOne({ role: 'client' });
    
    if (!client) {
      console.log('\n⚠️  No client users found in database.');
      console.log('   Creating test client...');
      
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.default.hash('password123', 10);
      
      const newClient = await User.create({
        fullName: 'Test Client',
        email: 'testclient@legalease.dev',
        phone: '9999999999',
        password: hashedPassword,
        role: 'client',
        isEmailVerified: true
      });
      
      console.log('✅ Test client created:', newClient.email);
      console.log('   ID:', newClient._id);
      
      await mongoose.connection.close();
      process.exit(0);
    }

    console.log('\n📋 Found Client:');
    console.log('  - Name:', client.fullName);
    console.log('  - User ID:', client._id);

    // Test appointment data
    const appointmentData = {
      clientId: client._id,
      lawyerId: lawyer.userId._id, // This should be the User ID
      appointmentDate: new Date('2026-12-15'),
      timeSlot: lawyer.availability?.timeSlots?.[0] || { start: '09:00', end: '10:00' },
      consultationType: lawyer.consultationModes?.[0] || 'Video Call',
      reason: 'Test appointment booking',
      notes: 'This is a test appointment',
      fee: lawyer.consultationFee
    };

    console.log('\n📝 Test Appointment Data:');
    console.log('  - Client ID:', appointmentData.clientId);
    console.log('  - Lawyer User ID:', appointmentData.lawyerId);
    console.log('  - Date:', appointmentData.appointmentDate);
    console.log('  - Time Slot:', appointmentData.timeSlot);
    console.log('  - Consultation Type:', appointmentData.consultationType);
    console.log('  - Fee:', appointmentData.fee);

    // Check if lawyer exists with this userId
    const lawyerCheck = await Lawyer.findOne({ 
      userId: appointmentData.lawyerId, 
      verificationStatus: 'verified' 
    });
    
    console.log('\n🔍 Verification Check:');
    console.log('  - Lawyer found by userId?', lawyerCheck ? '✅ Yes' : '❌ No');
    
    if (lawyerCheck) {
      console.log('  - Lawyer verification status:', lawyerCheck.verificationStatus);
      console.log('  - Lawyer consultation fee:', lawyerCheck.consultationFee);
    }

    // Check for existing appointments on this slot
    const existingAppointment = await Appointment.findOne({
      lawyerId: appointmentData.lawyerId,
      appointmentDate: appointmentData.appointmentDate,
      'timeSlot.start': appointmentData.timeSlot.start,
      status: { $in: ['pending', 'confirmed'] }
    });

    console.log('  - Time slot already booked?', existingAppointment ? '❌ Yes' : '✅ No');

    // Try to create appointment
    console.log('\n⏳ Creating test appointment...');
    const appointment = await Appointment.create(appointmentData);

    console.log('✅ Appointment created successfully!');
    console.log('  - Appointment ID:', appointment._id);
    console.log('  - Status:', appointment.status);

    // Populate and show details
    await appointment.populate([
      { path: 'clientId', select: 'fullName email phone' },
      { path: 'lawyerId', select: 'fullName email phone' }
    ]);

    console.log('  - Client:', appointment.clientId.fullName);
    console.log('  - Lawyer:', appointment.lawyerId.fullName);

    await mongoose.connection.close();
    console.log('\n✅ Test completed successfully!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error during test:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
};

testBooking();
