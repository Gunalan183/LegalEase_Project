import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

// Load environment variables
dotenv.config();

const testEmailService = async () => {
  console.log('\n🔍 Testing Email Service...\n');
  
  // Check if email credentials are set
  console.log('EMAIL_USER:', process.env.EMAIL_USER);
  console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '***SET***' : '❌ NOT SET');
  
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.error('\n❌ Email credentials not found in .env file');
    process.exit(1);
  }
  
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
    
    // Verify connection
    console.log('\n📡 Verifying connection to Gmail...');
    await transporter.verify();
    console.log('✅ Connection successful!\n');
    
    // Send test email
    const testEmail = process.env.EMAIL_USER; // Send to yourself for testing
    const testOTP = '123456';
    
    console.log(`📧 Sending test email to ${testEmail}...`);
    
    const info = await transporter.sendMail({
      from: `"LegalEase Test" <${process.env.EMAIL_USER}>`,
      to: testEmail,
      subject: 'Test Email - LegalEase OTP Service',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #102a43 0%, #334e68 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1>🏛️ LegalEase</h1>
            <p>Email Service Test</p>
          </div>
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2>Test Email Successful!</h2>
            <p>Your email service is working correctly.</p>
            <div style="background: white; border: 2px solid #334e68; padding: 20px; text-align: center; margin: 20px 0; border-radius: 10px;">
              <div style="font-size: 36px; font-weight: bold; color: #334e68; letter-spacing: 5px;">${testOTP}</div>
            </div>
            <p>This is a test OTP code.</p>
          </div>
        </div>
      `
    });
    
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('\n✨ Email service is working correctly!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Email service test failed:');
    console.error('Error:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('\n💡 Authentication failed. This could mean:');
      console.error('   1. Your Gmail password is incorrect');
      console.error('   2. You need to use an App Password instead of your regular password');
      console.error('   3. 2-Step Verification is not enabled on your Google account');
      console.error('\n📝 To fix:');
      console.error('   1. Go to https://myaccount.google.com/security');
      console.error('   2. Enable 2-Step Verification');
      console.error('   3. Go to https://myaccount.google.com/apppasswords');
      console.error('   4. Create a new App Password for "Mail"');
      console.error('   5. Update EMAIL_PASSWORD in your .env file with the new App Password');
    } else if (error.code === 'ECONNECTION') {
      console.error('\n💡 Connection failed. Check your internet connection.');
    }
    
    console.error('\n');
    process.exit(1);
  }
};

// Run the test
testEmailService();
