// Test all backend routes for basic functionality
const axios = require('axios');

async function testAllRoutes() {
  const baseURL = 'http://localhost:5000';
  let token = null;
  
  try {
    console.log('🔍 Testing all backend routes...\n');
    
    // 1. Test health endpoint
    console.log('1. Testing health endpoint...');
    try {
      const health = await axios.get(`${baseURL}/api/health`);
      console.log('✅ Health:', health.data.message);
    } catch (error) {
      console.log('❌ Health failed:', error.response?.data || error.message);
    }
    
    // 2. Test login to get token
    console.log('\n2. Testing authentication...');
    try {
      const login = await axios.post(`${baseURL}/api/auth/login`, {
        email: 'test@test.com',
        password: 'test123'
      });
      token = login.data.token;
      console.log('✅ Login successful');
    } catch (error) {
      console.log('❌ Login failed:', error.response?.data || error.message);
      return;
    }
    
    // Create authenticated axios instance
    const authAxios = axios.create({
      baseURL,
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    // 3. Test all protected routes
    const routes = [
      { path: '/api/auth/me', name: 'Get current user' },
      { path: '/api/goals', name: 'Get goals' },
      { path: '/api/goals/stats', name: 'Get goals stats' },
      { path: '/api/profile', name: 'Get profile' },
      { path: '/api/analytics/dashboard', name: 'Analytics dashboard' },
      { path: '/api/companies', name: 'Get companies' },
      { path: '/api/interviews', name: 'Get interviews' },
      { path: '/api/interviews/stats', name: 'Get interviews stats' },
      { path: '/api/topics', name: 'Get topics' },
      { path: '/api/resources', name: 'Get resources' },
      { path: '/api/mcq', name: 'Get MCQs' },
      { path: '/api/resume', name: 'Get resume' },
      { path: '/api/problems', name: 'Get problems' }
    ];
    
    console.log('\n3. Testing protected routes...');
    for (const route of routes) {
      try {
        const response = await authAxios.get(route.path);
        console.log(`✅ ${route.name}: OK`);
      } catch (error) {
        console.log(`❌ ${route.name}: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      }
    }
    
    console.log('\n🎉 Route testing completed!');
    
  } catch (error) {
    console.error('❌ Critical error:', error.message);
  }
}

testAllRoutes();
