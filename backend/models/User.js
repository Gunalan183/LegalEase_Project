import mongoose from 'mongoose';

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

// Method to get user object without sensitive data
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject();
  return userObject;
};

// Indexes are already defined in schema fields with unique: true
// No need to add them again here

const User = mongoose.model('User', userSchema);

export default User;
