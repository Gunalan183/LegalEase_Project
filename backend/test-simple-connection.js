/**
 * Simple MongoDB Connection Test
 * Tests with both SRV and standard connection strings
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

console.log('\n🧪 Testing MongoDB Connection Methods...\n');

// Test 1: Try with DNS resolution disabled
const testWithOptions = async () => {
  console.log('Test 1: Trying with DNS options...');
  
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4, // Force IPv4
    });
    
    console.log('   ✅ Connection successful!');
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}\n`);
    
    await mongoose.connection.close();
    return true;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}\n`);
    return false;
  }
};

// Test 2: Check DNS resolution
const testDNS = async () => {
  console.log('Test 2: Checking DNS resolution...');
  
  const dns = await import('dns');
  const { promisify } = await import('util');
  const resolveSrv = promisify(dns.resolveSrv);
  
  try {
    const records = await resolveSrv('_mongodb._tcp.cluster0.xjitrxk.mongodb.net');
    console.log('   ✅ DNS resolution working');
    console.log(`   Found ${records.length} servers:\n`);
    records.forEach((record, i) => {
      console.log(`   Server ${i + 1}: ${record.name}:${record.port}`);
    });
    console.log('');
    return records;
  } catch (error) {
    console.log(`   ❌ DNS resolution failed: ${error.message}`);
    console.log('   This is the root cause of the connection issue.\n');
    return null;
  }
};

// Run tests
(async () => {
  const dnsRecords = await testDNS();
  
  if (!dnsRecords) {
    console.log('💡 Solution: We need to use a standard connection string instead of SRV.\n');
    console.log('📝 Next steps:');
    console.log('   1. Go to MongoDB Atlas');
    console.log('   2. Click "Connect" on your Cluster0');
    console.log('   3. Choose "Connect your application"');
    console.log('   4. Select "Driver: Node.js"');
    console.log('   5. Look for a connection string that starts with:');
    console.log('      mongodb://  (not mongodb+srv://)');
    console.log('   6. Or we can try using the direct host addresses\n');
  } else {
    await testWithOptions();
  }
})();
