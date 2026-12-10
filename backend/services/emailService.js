import nodemailer from 'nodemailer';

/**
 * Email Service
 * Sends OTP emails to users
 */

/**
 * Send OTP email
 */
export const sendOTPEmail = async (email, otp, purpose) => {
  try {
    // For development: Also log to console
    console.log('\n================================');
    console.log('📧 Sending OTP Email');
    console.log('================================');
    console.log(`To: ${email}`);
    console.log(`Purpose: ${purpose}`);
    console.log(`OTP Code: ${otp}`);
    console.log('================================\n');
    
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
    
    // Email content
    const purposeText = purpose === 'registration' ? 'Registration' : 'Login';
    
    const mailOptions = {
      from: `"LegalEase" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Your LegalEase OTP Code - ${purposeText}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #102a43 0%, #334e68 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px solid #334e68; padding: 20px; text-align: center; margin: 20px 0; border-radius: 10px; }
            .otp-code { font-size: 36px; font-weight: bold; color: #334e68; letter-spacing: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
            .warning { color: #ef4444; font-size: 14px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏛️ LegalEase</h1>
              <p>Your Legal Information & Management Portal</p>
            </div>
            <div class="content">
              <h2>Your OTP Code for ${purposeText}</h2>
              <p>Hello,</p>
              <p>Your One-Time Password (OTP) for ${purposeText.toLowerCase()} is:</p>
              
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
              </div>
              
              <p><strong>This code will expire in 10 minutes.</strong></p>
              
              <p>If you didn't request this code, please ignore this email and ensure your account is secure.</p>
              
              <div class="warning">
                ⚠️ Never share your OTP with anyone. LegalEase staff will never ask for your OTP.
              </div>
            </div>
            <div class="footer">
              <p>&copy; 2026 LegalEase. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
    
    // Send email
    await transporter.sendMail(mailOptions);
    
    console.log(`✅ OTP email sent successfully to ${email}`);
    
    return { success: true, message: 'OTP sent successfully' };
  } catch (error) {
    console.error('❌ Error sending OTP email:', error);
    throw new Error('Failed to send OTP email. Please try again.');
  }
};
