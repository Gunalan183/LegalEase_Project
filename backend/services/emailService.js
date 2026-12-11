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
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6; 
              color: #1e293b;
              background: linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%);
              padding: 20px;
            }
            .email-wrapper { 
              max-width: 600px; 
              margin: 0 auto; 
              background: white;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            }
            .header { 
              background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%);
              padding: 40px 30px;
              text-align: center;
              position: relative;
            }
            .header::after {
              content: '';
              position: absolute;
              bottom: -20px;
              left: 0;
              right: 0;
              height: 20px;
              background: white;
              border-radius: 50% 50% 0 0 / 100% 100% 0 0;
            }
            .logo-container {
              display: inline-flex;
              align-items: center;
              gap: 12px;
              margin-bottom: 16px;
            }
            .logo {
              width: 48px;
              height: 48px;
              background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
              border-radius: 12px;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              font-size: 24px;
            }
            .brand-name {
              font-size: 28px;
              font-weight: 700;
              color: white;
              letter-spacing: -0.5px;
            }
            .tagline {
              color: #94a3b8;
              font-size: 14px;
              margin-top: 8px;
            }
            .content { 
              padding: 50px 40px 40px;
              background: white;
            }
            .greeting {
              font-size: 24px;
              font-weight: 700;
              color: #0f172a;
              margin-bottom: 16px;
            }
            .message {
              color: #475569;
              font-size: 16px;
              margin-bottom: 32px;
              line-height: 1.6;
            }
            .otp-container {
              background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
              border: 2px solid #e2e8f0;
              border-radius: 16px;
              padding: 32px;
              text-align: center;
              margin: 32px 0;
              position: relative;
              overflow: hidden;
            }
            .otp-container::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              height: 4px;
              background: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%);
            }
            .otp-label {
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #64748b;
              margin-bottom: 12px;
            }
            .otp-code { 
              font-size: 48px;
              font-weight: 800;
              color: #0f172a;
              letter-spacing: 12px;
              margin: 16px 0;
              font-family: 'Courier New', monospace;
              text-shadow: 2px 2px 4px rgba(0,0,0,0.05);
            }
            .otp-validity {
              display: inline-flex;
              align-items: center;
              gap: 8px;
              background: white;
              padding: 12px 20px;
              border-radius: 24px;
              font-size: 14px;
              color: #64748b;
              font-weight: 600;
              margin-top: 16px;
              border: 1px solid #e2e8f0;
            }
            .info-box {
              background: #eff6ff;
              border-left: 4px solid #3b82f6;
              padding: 16px 20px;
              border-radius: 8px;
              margin: 24px 0;
            }
            .info-box p {
              color: #1e40af;
              font-size: 14px;
              margin: 0;
            }
            .warning-box {
              background: #fef2f2;
              border-left: 4px solid #ef4444;
              padding: 16px 20px;
              border-radius: 8px;
              margin: 24px 0;
            }
            .warning-box p {
              color: #991b1b;
              font-size: 14px;
              margin: 0;
              font-weight: 500;
            }
            .security-tips {
              background: #f8fafc;
              border-radius: 12px;
              padding: 24px;
              margin: 24px 0;
            }
            .security-tips h3 {
              font-size: 16px;
              color: #0f172a;
              margin-bottom: 12px;
              font-weight: 600;
            }
            .security-tips ul {
              list-style: none;
              padding: 0;
            }
            .security-tips li {
              padding: 8px 0;
              color: #475569;
              font-size: 14px;
              display: flex;
              align-items: flex-start;
              gap: 8px;
            }
            .security-tips li::before {
              content: '✓';
              color: #10b981;
              font-weight: bold;
              flex-shrink: 0;
            }
            .footer { 
              background: #f8fafc;
              padding: 32px 40px;
              text-align: center;
              border-top: 1px solid #e2e8f0;
            }
            .footer-logo {
              font-size: 20px;
              font-weight: 700;
              color: #0f172a;
              margin-bottom: 8px;
            }
            .footer-text {
              color: #64748b;
              font-size: 13px;
              margin: 4px 0;
            }
            .social-links {
              margin: 20px 0;
            }
            .social-link {
              display: inline-block;
              width: 36px;
              height: 36px;
              background: white;
              border-radius: 50%;
              margin: 0 6px;
              line-height: 36px;
              color: #64748b;
              text-decoration: none;
              border: 1px solid #e2e8f0;
            }
            .copyright {
              color: #94a3b8;
              font-size: 12px;
              margin-top: 16px;
            }
            @media only screen and (max-width: 600px) {
              .content { padding: 30px 24px; }
              .otp-code { font-size: 36px; letter-spacing: 8px; }
              .greeting { font-size: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="email-wrapper">
            <div class="header">
              <div class="logo-container">
                <div class="logo">⚖️</div>
                <div class="brand-name">LegalEase</div>
              </div>
              <div class="tagline">Your Trusted Legal Partner</div>
            </div>
            
            <div class="content">
              <div class="greeting">Hello! 👋</div>
              
              <p class="message">
                You've requested a one-time password (OTP) for <strong>${purposeText.toLowerCase()}</strong> on LegalEase. 
                Use the code below to continue.
              </p>
              
              <div class="otp-container">
                <div class="otp-label">Your Verification Code</div>
                <div class="otp-code">${otp}</div>
                <div class="otp-validity">
                  ⏱️ Valid for 10 minutes
                </div>
              </div>
              
              <div class="info-box">
                <p><strong>💡 Tip:</strong> Copy and paste this code into the verification screen to complete your ${purposeText.toLowerCase()}.</p>
              </div>
              
              <div class="warning-box">
                <p><strong>⚠️ Security Alert:</strong> Never share your OTP with anyone. LegalEase staff will never ask for your verification code.</p>
              </div>
              
              <div class="security-tips">
                <h3>🔒 Keep Your Account Safe</h3>
                <ul>
                  <li>This code expires in 10 minutes</li>
                  <li>Only use this code on the LegalEase website</li>
                  <li>If you didn't request this code, ignore this email</li>
                  <li>Contact support if you notice suspicious activity</li>
                </ul>
              </div>
            </div>
            
            <div class="footer">
              <div class="footer-logo">LegalEase</div>
              <p class="footer-text">Making legal services accessible to everyone</p>
              
              <div class="social-links">
                <a href="#" class="social-link">f</a>
                <a href="#" class="social-link">t</a>
                <a href="#" class="social-link">in</a>
              </div>
              
              <p class="footer-text">
                Need help? Contact us at support@legalease.com
              </p>
              
              <p class="copyright">
                © 2026 LegalEase. All rights reserved.<br>
                This is an automated email. Please do not reply.
              </p>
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
