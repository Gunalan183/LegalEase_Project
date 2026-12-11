import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Lawyer from './models/Lawyer.js';
import Appointment from './models/Appointment.js';
import Case from './models/Case.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedMoreData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    // Get existing lawyers
    const existingLawyers = await Lawyer.find({ verificationStatus: 'verified' }).populate('userId').limit(5);
    console.log(`Found ${existingLawyers.length} existing lawyers\n`);

    // Get test client
    let testClient = await User.findOne({ email: 'testclient@legalease.dev' });
    if (!testClient) {
      console.log('Creating test client...');
      const hashedPassword = await bcrypt.hash('password123', 10);
      testClient = await User.create({
        fullName: 'Test Client',
        email: 'testclient@legalease.dev',
        phone: '9999999999',
        password: hashedPassword,
        role: 'client',
        isEmailVerified: true
      });
    }
    console.log(`✅ Test client: ${testClient.email}\n`);

    // ========================================
    // SEED 10 MORE LAWYERS
    // ========================================
    console.log('👨‍⚖️ Adding 10 more lawyers...\n');

    const newLawyersData = [
      {
        fullName: 'Adv. Rajesh Kumar', email: 'rajesh.kumar@legalease.dev', phone: '9876543201',
        barCouncilNumber: 'DL/2010/12345', specialization: ['Criminal Law', 'Cybercrime'], experience: 14,
        city: 'New Delhi', state: 'Delhi', consultationFee: 2200, rating: 4.7
      },
      {
        fullName: 'Adv. Arjun Patel', email: 'arjun.patel@legalease.dev', phone: '9825678901',
        barCouncilNumber: 'GJ/2011/56789', specialization: ['Business Law', 'Tax Law'], experience: 13,
        city: 'Ahmedabad', state: 'Gujarat', consultationFee: 2800, rating: 4.8
      },
      {
        fullName: 'Adv. Kavita Reddy', email: 'kavita.reddy@legalease.dev', phone: '9440123456',
        barCouncilNumber: 'AP/2016/88901', specialization: ['Family Law'], experience: 8,
        city: 'Visakhapatnam', state: 'Andhra Pradesh', consultationFee: 1600, rating: 4.9
      },
      {
        fullName: 'Adv. Sanjay Verma', email: 'sanjay.verma@legalease.dev', phone: '9821234567',
        barCouncilNumber: 'MH/2013/44556', specialization: ['Property Law'], experience: 11,
        city: 'Mumbai', state: 'Maharashtra', consultationFee: 3000, rating: 4.7
      },
      {
        fullName: 'Adv. Deepika Menon', email: 'deepika.menon@legalease.dev', phone: '9900112233',
        barCouncilNumber: 'KA/2017/99001', specialization: ['Employment Law'], experience: 7,
        city: 'Bengaluru', state: 'Karnataka', consultationFee: 1900, rating: 4.6
      },
      {
        fullName: 'Adv. Rahul Khanna', email: 'rahul.khanna@legalease.dev', phone: '9810987654',
        barCouncilNumber: 'DL/2015/23456', specialization: ['Criminal Law', 'Consumer Protection'], experience: 9,
        city: 'New Delhi', state: 'Delhi', consultationFee: 2100, rating: 4.5
      },
      {
        fullName: 'Adv. Sunita Desai', email: 'sunita.desai@legalease.dev', phone: '9820123456',
        barCouncilNumber: 'MH/2010/11223', specialization: ['Tax Law', 'Business Law'], experience: 14,
        city: 'Mumbai', state: 'Maharashtra', consultationFee: 3200, rating: 4.8
      },
      {
        fullName: 'Adv. Aditya Joshi', email: 'aditya.joshi@legalease.dev', phone: '9765432109',
        barCouncilNumber: 'MH/2019/55667', specialization: ['Immigration Law'], experience: 5,
        city: 'Pune', state: 'Maharashtra', consultationFee: 2400, rating: 4.7
      },
      {
        fullName: 'Adv. Neha Kapoor', email: 'neha.kapoor@legalease.dev', phone: '9988776655',
        barCouncilNumber: 'HR/2014/77889', specialization: ['Business Law'], experience: 10,
        city: 'Gurugram', state: 'Haryana', consultationFee: 2600, rating: 4.6
      },
      {
        fullName: 'Adv. Ramesh Pillai', email: 'ramesh.pillai@legalease.dev', phone: '9446655443',
        barCouncilNumber: 'KL/2012/22334', specialization: ['Business Law', 'Property Law'], experience: 12,
        city: 'Kochi', state: 'Kerala', consultationFee: 2700, rating: 4.8
      }
    ];

    const allLawyers = [...existingLawyers];
    for (const data of newLawyersData) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: data.email });
      if (existingUser) {
        console.log(`⏭️  Skipping ${data.email} (already exists)`);
        const existingLawyer = await Lawyer.findOne({ userId: existingUser._id });
        if (existingLawyer) {
          allLawyers.push(existingLawyer);
        }
        continue;
      }

      const hashedPassword = await bcrypt.hash('password123', 10);
      const user = await User.create({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: hashedPassword,
        role: 'lawyer',
        isEmailVerified: true
      });

      const lawyer = await Lawyer.create({
        userId: user._id,
        barCouncilNumber: data.barCouncilNumber,
        specialization: data.specialization,
        experience: data.experience,
        education: [{ degree: 'LL.B.', institution: 'Law College', year: 2024 - data.experience }],
        officeAddress: { city: data.city, state: data.state, street: 'Main Street', zipCode: '000000' },
        consultationFee: data.consultationFee,
        consultationModes: ['Video Call', 'In-Person'],
        languages: ['English', 'Hindi'],
        about: `Experienced ${data.specialization[0]} specialist with ${data.experience} years of practice.`,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          timeSlots: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }]
        },
        verificationStatus: 'verified',
        profileCompleted: true,
        totalCases: data.experience * 15,
        rating: { average: data.rating, count: data.experience * 5 }
      });

      allLawyers.push({ user, lawyer });
      console.log(`✅ ${user.fullName}`);
    }

    console.log(`\n✅ Total lawyers now: ${allLawyers.length}\n`);

    // ========================================
    // SEED 20 APPOINTMENTS
    // ========================================
    console.log('📅 Seeding 20 Appointments...\n');
    await Appointment.deleteMany({});

    const appointmentReasons = [
      'Initial consultation for property dispute case',
      'Follow-up on ongoing criminal case proceedings',
      'GST compliance review and tax planning',
      'Divorce petition filing consultation',
      'Employment termination legal advice',
      'Consumer complaint preparation',
      'Trademark registration consultation',
      'Child custody arrangement discussion',
      'Property sale deed verification',
      'Bail application consultation',
      'Contract review for business partnership',
      'Income tax appeal preparation',
      'Will and succession planning',
      'Tenant eviction legal notice',
      'Cyber fraud FIR consultation',
      'Corporate compliance audit review',
      'Labour law dispute resolution',
      'Medical negligence case discussion',
      'Defamation case legal opinion',
      'Real estate title verification'
    ];

    for (let i = 0; i < 20; i++) {
      const lawyer = allLawyers[i % allLawyers.length];
      const daysAhead = i + 2;
      const statuses = ['pending', 'confirmed', 'completed'];
      
      await Appointment.create({
        clientId: testClient._id,
        lawyerId: lawyer.userId,  // Changed from lawyer.user._id
        appointmentDate: new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000),
        timeSlot: { start: i % 2 === 0 ? '09:00' : '14:00', end: i % 2 === 0 ? '12:00' : '17:00' },
        consultationType: ['Video Call', 'In-Person', 'Phone Call'][i % 3],
        reason: appointmentReasons[i],
        status: statuses[i % 3],
        notes: `Appointment ${i + 1} notes`,
        fee: lawyer.consultationFee  // Changed from lawyer.lawyer.consultationFee
      });
    }

    console.log('✅ Created 20 appointments\n');

    // ========================================
    // SEED 15 CASES
    // ========================================
    console.log('⚖️  Seeding 15 Cases...\n');
    await Case.deleteMany({});

    const caseTitles = [
      { title: 'Property Boundary Dispute with Neighbor', category: 'Property Law', court: 'Civil Court' },
      { title: 'Cheque Dishonour Case - Section 138 NI Act', category: 'Criminal Law', court: 'Metropolitan Court' },
      { title: 'GST Input Tax Credit Disallowance Appeal', category: 'Tax Law', court: 'GST Tribunal' },
      { title: 'Divorce by Mutual Consent Petition', category: 'Family Law', court: 'Family Court' },
      { title: 'Wrongful Termination and Backwages Claim', category: 'Employment Law', court: 'Labour Court' },
      { title: 'Builder Delay - Consumer Compensation Case', category: 'Consumer Protection', court: 'Consumer Forum' },
      { title: 'Trademark Infringement Injunction', category: 'Intellectual Property', court: 'High Court' },
      { title: 'Child Custody Modification Petition', category: 'Family Law', court: 'Family Court' },
      { title: 'Property Title Verification Suit', category: 'Property Law', court: 'District Court' },
      { title: 'Online Investment Fraud FIR', category: 'Cybercrime', court: 'Cyber Cell' },
      { title: 'Partnership Dissolution and Settlement', category: 'Business Law', court: 'Civil Court' },
      { title: 'Income Tax Demand Appeal', category: 'Tax Law', court: 'Income Tax Tribunal' },
      { title: 'Medical Negligence Compensation Claim', category: 'Consumer Protection', court: 'Consumer Court' },
      { title: 'Employment Contract Breach', category: 'Employment Law', court: 'Civil Court' },
      { title: 'Copyright Infringement - Content Theft', category: 'Intellectual Property', court: 'District Court' }
    ];

    for (let i = 0; i < 15; i++) {
      const lawyer = allLawyers[i % allLawyers.length];
      const caseData = caseTitles[i];
      const statuses = ['registered', 'in_progress', 'resolved'];
      
      await Case.create({
        clientId: testClient._id,
        lawyerId: lawyer.user._id,
        title: caseData.title,
        caseId: `CASE/2026/${String(i + 1).padStart(3, '0')}`,
        description: `Detailed description of ${caseData.title}. Client seeks legal remedy and resolution.`,
        category: caseData.category,
        status: statuses[i % 3],
        filingDate: new Date(Date.now() - (i + 10) * 24 * 60 * 60 * 1000),
        nextHearing: i % 3 !== 2 ? new Date(Date.now() + (i + 5) * 24 * 60 * 60 * 1000) : null,
        court: `${caseData.court}, ${lawyer.lawyer.officeAddress.city}`,
        documents: []
      });
    }

    console.log('✅ Created 15 cases\n');

    console.log('═══════════════════════════════════════');
    console.log('✨ Seeding Complete!');
    console.log('═══════════════════════════════════════');
    console.log(`📊 Final Summary:`);
    console.log(`   - Total Lawyers: ${allLawyers.length}`);
    console.log(`   - Appointments: 20`);
    console.log(`   - Cases: 15`);
    console.log(`\n🔐 Test Client: testclient@legalease.dev / password123`);
    console.log(`🔐 All Lawyers: password123`);
    console.log('═══════════════════════════════════════\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

seedMoreData();
