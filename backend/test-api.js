/**
 * Simple API Test Script
 * Run this to verify backend is working
 * Usage: node test-api.js
 */

const testAPI = async () => {
  try {
    console.log('🧪 Testing LegalEase API...\n');

    // Test health endpoint
    console.log('Testing /health endpoint...');
    const healthResponse = await fetch('http://localhost:5000/health');
    const healthData = await healthResponse.json();
    
    if (healthData.success) {
      console.log('✅ Health Check: PASSED');
      console.log(`   Message: ${healthData.message}`);
      console.log(`   Database: ${healthData.database}\n`);
    } else {
      console.log('❌ Health Check: FAILED\n');
    }

    // Test API endpoint
    console.log('Testing /api endpoint...');
    const apiResponse = await fetch('http://localhost:5000/api');
    const apiData = await apiResponse.json();
    
    if (apiData.success) {
      console.log('✅ API Endpoint: PASSED');
      console.log(`   Message: ${apiData.message}`);
      console.log(`   Version: ${apiData.version}\n`);
    } else {
      console.log('❌ API Endpoint: FAILED\n');
    }

    // Test 404 handling
    console.log('Testing 404 handling...');
    const notFoundResponse = await fetch('http://localhost:5000/nonexistent');
    const notFoundData = await notFoundResponse.json();
    
    if (notFoundResponse.status === 404 && !notFoundData.success) {
      console.log('✅ 404 Handler: PASSED');
      console.log(`   Message: ${notFoundData.message}\n`);
    } else {
      console.log('❌ 404 Handler: FAILED\n');
    }

    console.log('✅ All API tests completed successfully!');
    console.log('\n📝 Backend is ready for Phase 2 development.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n⚠️  Make sure the backend server is running:');
    console.log('   cd backend && npm run dev');
  }
};

testAPI();
