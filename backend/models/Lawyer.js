import mongoose from 'mongoose';

/**
 * Lawyer Profile Schema
 * Extended profile information for users with 'lawyer' role
 */
const lawyerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  
  barCouncilNumber: {
    type: String,
    unique: true,
    trim: true
  },
  
  specialization: [{
    type: String,
    enum: [
      'Criminal Law',
      'Family Law',
      'Property Law',
      'Consumer Protection',
      'Cybercrime',
      'Employment Law',
      'Constitutional Law',
      'Business Law',
      'Tax Law',
      'Immigration Law',
      'Other'
    ],
  }],
  
  experience: {
    type: Number,
    min: [0, 'Experience cannot be negative'],
    max: [70, 'Experience seems too high']
  },
  
  education: [{
    degree: {
      type: String,
      required: true
    },
    institution: {
      type: String,
      required: true
    },
    year: {
      type: Number,
      required: true
    }
  }],
  
  officeAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  
  consultationFee: {
    type: Number,
    min: [0, 'Consultation fee cannot be negative']
  },
  
  consultationModes: [{
    type: String,
    enum: ['In-Person', 'Video Call', 'Phone Call'],
    required: true
  }],
  
  availability: {
    days: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }],
    timeSlots: [{
      start: String, // Format: "09:00"
      end: String    // Format: "17:00"
    }],
    // Advanced scheduling
    slotDuration: {
      type: Number,
      default: 30, // minutes per bookable slot
      min: [15, 'Slot duration must be at least 15 minutes']
    },
    bufferMinutes: {
      type: Number,
      default: 0, // break between appointments
      min: [0, 'Buffer cannot be negative'],
      max: [120, 'Buffer cannot exceed 120 minutes']
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata'
    },
    unavailableDates: [{
      date: {
        type: Date,
        required: true
      },
      reason: {
        type: String,
        default: 'Unavailable'
      }
    }]
  },
  
  languages: [{
    type: String,
    default: ['English']
  }],
  
  about: {
    type: String,
    maxlength: [1000, 'About section cannot exceed 1000 characters']
  },
  
  achievements: [{
    title: String,
    description: String,
    year: Number
  }],
  
  profileCompleted: {
    type: Boolean,
    default: false
  },
  
  verificationDocuments: [{
    documentType: {
      type: String,
      enum: ['Bar Council Certificate', 'Degree Certificate', 'Educational Certificate', 'ID Proof', 'Identity Proof', 'Practice Certificate', 'Other Document', 'Other']
    },
    documentUrl: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  
  verificationNotes: {
    type: String,
    default: ''
  },
  
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  
  verifiedAt: {
    type: Date,
    default: null
  },
  
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  
  totalCases: {
    type: Number,
    default: 0
  },
  
  isAvailableForAppointment: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for faster searches
// Note: userId index is automatic due to unique: true constraint
lawyerSchema.index({ specialization: 1 });
lawyerSchema.index({ verificationStatus: 1 });
lawyerSchema.index({ 'rating.average': -1 });
lawyerSchema.index({ experience: -1 });

// Virtual for full lawyer profile (populated with user data)
lawyerSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

// Ensure virtuals are included when converting to JSON
lawyerSchema.set('toJSON', { virtuals: true });
lawyerSchema.set('toObject', { virtuals: true });

const Lawyer = mongoose.model('Lawyer', lawyerSchema);

export default Lawyer;
