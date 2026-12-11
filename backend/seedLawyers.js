import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Lawyer from './models/Lawyer.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedLawyers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Sample lawyer data
    const lawyersData = [
      {
        user: {
          fullName: 'Adv. Priya Sharma',
          email: 'priya.sharma@legalease.dev',
          phone: '9876543210',
          password: 'password123',
          role: 'lawyer',
          isEmailVerified: true
        },
        lawyer: {
          barCouncilNumber: 'TN/2012/45821',
          specialization: ['Family Law', 'Property Law'],
          experience: 12,
          education: [
            {
              degree: 'LL.B.',
              institution: 'University of Madras',
              year: 2012
            }
          ],
          officeAddress: {
            street: '123 Mount Road',
            city: 'Chennai',
            state: 'Tamil Nadu',
            zipCode: '600001'
          },
          consultationFee: 1500,
          consultationModes: ['In-Person', 'Video Call'],
          languages: ['English', 'Tamil', 'Hindi'],
          about: 'Family and property law specialist with a focus on mediation-first settlements and clear client communication.',
          availability: {
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            timeSlots: [
              { start: '09:00', end: '12:00' },
              { start: '14:00', end: '17:00' }
            ]
          },
          verificationStatus: 'verified',
          profileCompleted: true,
          totalCases: 210,
          rating: {
            average: 4.8,
            count: 64
          }
        }
      },
      {
        user: {
          fullName: 'Adv. Rohan Mehta',
          email: 'rohan.mehta@legalease.dev',
          phone: '9876501234',
          password: 'password123',
          role: 'lawyer',
          isEmailVerified: true
        },
        lawyer: {
          barCouncilNumber: 'KA/2015/22910',
          specialization: ['Criminal Law', 'Cybercrime'],
          experience: 9,
          education: [
            {
              degree: 'LL.M. Criminal Law',
              institution: 'NLSIU Bengaluru',
              year: 2016
            }
          ],
          officeAddress: {
            street: '45 MG Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            zipCode: '560001'
          },
          consultationFee: 2000,
          consultationModes: ['In-Person', 'Phone Call', 'Video Call'],
          languages: ['English', 'Kannada', 'Hindi'],
          about: 'Criminal defense lawyer with experience in cybercrime, bail applications, and trial advocacy.',
          availability: {
            days: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
            timeSlots: [
              { start: '10:00', end: '13:00' },
              { start: '15:00', end: '18:00' }
            ]
          },
          verificationStatus: 'verified',
          profileCompleted: true,
          totalCases: 156,
          rating: {
            average: 4.6,
            count: 41
          }
        }
      },
      {
        user: {
          fullName: 'Adv. Ananya Iyer',
          email: 'ananya.iyer@legalease.dev',
          phone: '9840011223',
          password: 'password123',
          role: 'lawyer',
          isEmailVerified: true
        },
        lawyer: {
          barCouncilNumber: 'TS/2009/11002',
          specialization: ['Business Law', 'Tax Law'],
          experience: 15,
          education: [
            {
              degree: 'LL.B.',
              institution: 'NALSAR',
              year: 2009
            }
          ],
          officeAddress: {
            street: '78 Banjara Hills',
            city: 'Hyderabad',
            state: 'Telangana',
            zipCode: '500034'
          },
          consultationFee: 2500,
          consultationModes: ['Video Call', 'In-Person'],
          languages: ['English', 'Telugu'],
          about: 'Advises startups and SMEs on contracts, compliance, GST disputes, and shareholder agreements.',
          availability: {
            days: ['Tuesday', 'Thursday', 'Friday'],
            timeSlots: [
              { start: '09:00', end: '12:00' },
              { start: '14:00', end: '17:00' }
            ]
          },
          verificationStatus: 'verified',
          profileCompleted: true,
          totalCases: 302,
          rating: {
            average: 4.9,
            count: 88
          }
        }
      },
      {
        user: {
          fullName: 'Adv. Vikram Singh',
          email: 'vikram.singh@legalease.dev',
          phone: '9811122233',
          password: 'password123',
          role: 'lawyer',
          isEmailVerified: true
        },
        lawyer: {
          barCouncilNumber: 'DL/2018/77331',
          specialization: ['Employment Law', 'Constitutional Law'],
          experience: 7,
          education: [
            {
              degree: 'LL.B.',
              institution: 'Delhi University',
              year: 2018
            }
          ],
          officeAddress: {
            street: '12 Connaught Place',
            city: 'Delhi',
            state: 'Delhi',
            zipCode: '110001'
          },
          consultationFee: 1800,
          consultationModes: ['Phone Call', 'Video Call'],
          languages: ['English', 'Hindi'],
          about: 'Handles workplace disputes, wrongful termination, and public interest matters.',
          availability: {
            days: ['Monday', 'Tuesday', 'Thursday'],
            timeSlots: [
              { start: '10:00', end: '13:00' },
              { start: '15:00', end: '18:00' }
            ]
          },
          verificationStatus: 'pending',
          profileCompleted: true,
          totalCases: 97,
          rating: {
            average: 4.4,
            count: 29
          }
        }
      },
      {
        user: {
          fullName: 'Adv. Meera Nair',
          email: 'meera.nair@legalease.dev',
          phone: '9447812345',
          password: 'password123',
          role: 'lawyer',
          isEmailVerified: true
        },
        lawyer: {
          barCouncilNumber: 'KL/2014/33445',
          specialization: ['Consumer Protection', 'Property Law'],
          experience: 10,
          education: [
            {
              degree: 'LL.B.',
              institution: 'Government Law College, Ernakulam',
              year: 2014
            }
          ],
          officeAddress: {
            street: '56 Marine Drive',
            city: 'Kochi',
            state: 'Kerala',
            zipCode: '682031'
          },
          consultationFee: 1200,
          consultationModes: ['In-Person', 'Video Call', 'Phone Call'],
          languages: ['English', 'Malayalam', 'Hindi'],
          about: 'Consumer rights advocate with expertise in real estate disputes and property documentation.',
          availability: {
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            timeSlots: [
              { start: '09:30', end: '12:30' },
              { start: '14:30', end: '17:30' }
            ]
          },
          verificationStatus: 'verified',
          profileCompleted: true,
          totalCases: 185,
          rating: {
            average: 4.7,
            count: 52
          }
        }
      }
    ];

    console.log('🗑️  Clearing existing lawyers and their user accounts...');
    
    // Find ALL lawyer users (not just the ones we're about to seed)
    const existingLawyerUsers = await User.find({ role: 'lawyer' });
    
    // Delete all lawyer profiles
    if (existingLawyerUsers.length > 0) {
      await Lawyer.deleteMany({ 
        userId: { $in: existingLawyerUsers.map(u => u._id) }
      });
      console.log(`   Deleted ${existingLawyerUsers.length} existing lawyer profiles`);
    }
    
    // Delete all lawyer users
    const deletedCount = await User.deleteMany({ role: 'lawyer' });
    console.log(`   Deleted ${deletedCount.deletedCount} lawyer user accounts`);

    console.log('👤 Creating lawyer users and profiles...');

    for (const data of lawyersData) {
      // Create user
      const hashedPassword = await bcrypt.hash(data.user.password, 10);
      const user = await User.create({
        ...data.user,
        password: hashedPassword
      });

      console.log(`✅ Created user: ${user.fullName} (${user.email})`);

      // Create lawyer profile
      const lawyer = await Lawyer.create({
        userId: user._id,
        ...data.lawyer
      });

      console.log(`✅ Created lawyer profile for: ${user.fullName}`);
      console.log(`   - Specialization: ${lawyer.specialization.join(', ')}`);
      console.log(`   - Status: ${lawyer.verificationStatus}`);
      console.log(`   - ID: ${lawyer._id}`);
    }

    console.log('\n✨ Seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Total lawyers created: ${lawyersData.length}`);
    console.log(`   - Verified lawyers: ${lawyersData.filter(l => l.lawyer.verificationStatus === 'verified').length}`);
    console.log(`   - Pending lawyers: ${lawyersData.filter(l => l.lawyer.verificationStatus === 'pending').length}`);
    console.log('\n🔐 Login credentials:');
    lawyersData.forEach(l => {
      console.log(`   - ${l.user.email} / password123`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding lawyers:', error);
    process.exit(1);
  }
};

seedLawyers();
