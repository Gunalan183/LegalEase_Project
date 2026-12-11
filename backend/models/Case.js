import mongoose from 'mongoose';

const caseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'closed', 'dismissed'],
    default: 'active'
  },
  caseType: {
    type: String,
    enum: ['Criminal', 'Civil', 'Corporate', 'Family', 'Property', 'Tax', 'Labor', 'Other'],
    default: 'Other'
  },
  court: {
    type: String,
    trim: true
  },
  caseNumber: {
    type: String,
    trim: true
  },
  filingDate: {
    type: Date,
    default: Date.now
  },
  nextHearingDate: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  timeline: [{
    date: {
      type: Date,
      default: Date.now
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  documents: [{
    name: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['property', 'contract', 'identity', 'court', 'general'],
      default: 'general'
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  notes: {
    type: String,
    trim: true
  },
  estimatedValue: {
    type: Number
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Generate unique case ID
caseSchema.pre('save', async function(next) {
  if (!this.caseId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Case').countDocuments();
    this.caseId = `LE-${year}-${String(count + 1001).padStart(4, '0')}`;
  }
  next();
});

// Indexes for better query performance
caseSchema.index({ lawyerId: 1, status: 1 });
caseSchema.index({ clientId: 1 });
caseSchema.index({ caseId: 1 });

const Case = mongoose.model('Case', caseSchema);

export default Case;
