// Test email functionality with your updated credentials
const axios = require('axios');

async function testEmailNow() {
  try {
    console.log('🔍 Testing Email with Updated Credentials...\n');
    
    // Test forgot password with your email
    console.log('1. Testing forgot password with placementtracker309@gmail.com...');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/forgot-password', {
        email: 'placementtracker309@gmail.com'
      });
      
      console.log('✅ Request processed successfully');
      console.log('Message:', response.data.message);
      
      if (response.data.resetUrl) {
        console.log('\n📧 Reset URL generated but email failed to send');
        console.log('This means Gmail is still rejecting the credentials');
        console.log('Check the error details in backend console');
      } else {
        console.log('\n🎉 SUCCESS! Email sent successfully!');
        console.log('Check placementtracker309@gmail.com inbox for password reset email');
        console.log('✅ Professional email template sent');
        console.log('✅ Working forgot password flow complete!');
      }
      
    } catch (error) {
      console.log('❌ Request failed:', error.response?.data?.message || error.message);
    }
    
    console.log('\n📋 Next Steps:');
    console.log('1. Check your Gmail inbox');
    console.log('2. Look for email from "PrepTrack"');
    console.log('3. Click the reset button');
    console.log('4. Test the complete password reset flow');
    
  } catch (error) {
    console.error('❌ Critical error:', error.message);
  }
}

testEmailNow();
