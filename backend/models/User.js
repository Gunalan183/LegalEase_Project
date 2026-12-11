import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * User Schema
 * Supports three roles: client, lawyer, admin
 */
const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email address'
    ]
  },
  
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  
  password: {
    type: String,
    required: function() {
      // Password is only required for non-OTP registrations
      // For OTP-based registrations, we'll generate a password automatically
      return false;
    },
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  
  role: {
    type: String,
    enum: {
      values: ['client', 'lawyer', 'admin'],
      message: 'Role must be either client, lawyer, or admin'
    },
    default: 'client'
  },
  
  isVerified: {
    type: Boolean,
    default: function() {
      // Auto-verify clients, but lawyers need admin verification
      return this.role === 'client';
    }
  },
  
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  profilePicture: {
    type: String,
    default: null
  },
  
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Method to compare password for login
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get user object without sensitive data
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

// Indexes are already defined in schema fields with unique: true
// No need to add them again here

const User = mongoose.model('User', userSchema);

export default User;
