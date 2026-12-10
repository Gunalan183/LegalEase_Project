/**
 * Authentication API Test Script
 * Tests all authentication endpoints
 * Make sure the server is running: npm run dev
 */

const API_URL = 'http://localhost:5000/api/auth';

console.log('\n🧪 Testing Authentication API...\n');

// Test data
const testUser = {
  fullName: 'Test Client',
  email: `test${Date.now()}@example.com`,
  phone: `${Math.floor(1000000000 + Math.random() * 9000000000)}`,
  password: 'Test@123',
  confirmPassword: 'Test@123',
  role: 'client'
};

let authToken = '';

/**
 * Test 1: Register new user
 */
const testRegister = async () => {
  console.log('Test 1: User Registration');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testUser)
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Registration successful');
      console.log(`   User: ${data.data.user.fullName}`);
      console.log(`   Email: ${data.data.user.email}`);
      console.log(`   Role: ${data.data.user.role}`);
      console.log(`   Token: ${data.token.substring(0, 20)}...`);
      authToken = data.token;
    } else {
      console.log('❌ Registration failed:', data.message);
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message);
  }
  
  console.log('');
};

/**
 * Test 2: Login with credentials
 */
const testLogin = async () => {
  console.log('Test 2: User Login');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Login successful');
      console.log(`   User: ${data.data.user.fullName}`);
      console.log(`   Last Login: ${data.data.user.lastLogin}`);
      authToken = data.token;
    } else {
      console.log('❌ Login failed:', data.message);
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
  }
  
  console.log('');
};

/**
 * Test 3: Get current user (protected route)
 */
const testGetMe = async () => {
  console.log('Test 3: Get Current User (Protected Route)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const response = await fetch(`${API_URL}/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ User data retrieved');
      console.log(`   ID: ${data.data.user._id}`);
      console.log(`   Name: ${data.data.user.fullName}`);
      console.log(`   Email: ${data.data.user.email}`);
      console.log(`   Role: ${data.data.user.role}`);
      console.log(`   Verified: ${data.data.user.isVerified}`);
    } else {
      console.log('❌ Failed to get user:', data.message);
    }
  } catch (error) {
    console.log('❌ Get user error:', error.message);
  }
  
  console.log('');
};

/**
 * Test 4: Access protected route without token
 */
const testUnauthorized = async () => {
  console.log('Test 4: Unauthorized Access (No Token)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const response = await fetch(`${API_URL}/me`, {
      method: 'GET'
    });
    
    const data = await response.json();
    
    if (!data.success) {
      console.log('✅ Correctly rejected unauthorized access');
      console.log(`   Message: ${data.message}`);
    } else {
      console.log('❌ Security issue: Allowed access without token!');
    }
  } catch (error) {
    console.log('❌ Test error:', error.message);
  }
  
  console.log('');
};

/**
 * Test 5: Login with wrong credentials
 */
const testWrongCredentials = async () => {
  console.log('Test 5: Login with Wrong Credentials');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testUser.email,
        password: 'WrongPassword123'
      })
    });
    
    const data = await response.json();
    
    if (!data.success) {
      console.log('✅ Correctly rejected wrong password');
      console.log(`   Message: ${data.message}`);
    } else {
      console.log('❌ Security issue: Allowed login with wrong password!');
    }
  } catch (error) {
    console.log('❌ Test error:', error.message);
  }
  
  console.log('');
};

/**
 * Run all tests
 */
const runTests = async () => {
  console.log('⚠️  Make sure the backend server is running on http://localhost:5000\n');
  
  await testRegister();
  await testLogin();
  await testGetMe();
  await testUnauthorized();
  await testWrongCredentials();
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ All authentication tests completed!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
};

// Run tests
runTests();
