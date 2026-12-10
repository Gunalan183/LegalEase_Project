import mongoose from 'mongoose';

/**
 * OTP Schema for email verification
 */
const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  
  otp: {
    type: String,
    required: true
  },
  
  purpose: {
    type: String,
    enum: ['registration', 'login'],
    required: true
  },
  
  isVerified: {
    type: Boolean,
    default: false
  },
  
  expiresAt: {
    type: Date,
    required: true,
    // OTP expires after 10 minutes
    default: () => new Date(Date.now() + 10 * 60 * 1000)
  }
}, {
  timestamps: true
});

// Index for auto-deletion of expired OTPs
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for faster queries
otpSchema.index({ email: 1, purpose: 1 });

const OTP = mongoose.model('OTP', otpSchema);

export default OTP;
