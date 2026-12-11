import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const listUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    const users = await User.find({}).select('fullName email role isEmailVerified');
    
    console.log('📋 All Users in Database:\n');
    
    const clients = users.filter(u => u.role === 'client');
    const lawyers = users.filter(u => u.role === 'lawyer');
    const admins = users.filter(u => u.role === 'admin');

    console.log(`👥 Clients (${clients.length}):`);
    clients.forEach(user => {
      console.log(`   - ${user.fullName} (${user.email}) ${user.isEmailVerified ? '✅' : '⏳'}`);
    });

    console.log(`\n👨‍⚖️ Lawyers (${lawyers.length}):`);
    lawyers.forEach(user => {
      console.log(`   - ${user.fullName} (${user.email}) ${user.isEmailVerified ? '✅' : '⏳'}`);
    });

    console.log(`\n👨‍💼 Admins (${admins.length}):`);
    admins.forEach(user => {
      console.log(`   - ${user.fullName} (${user.email}) ${user.isEmailVerified ? '✅' : '⏳'}`);
    });

    console.log(`\n📊 Total Users: ${users.length}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

listUsers();
