import mongoose from 'mongoose';

/**
 * Appointment Schema
 * Manages appointments between clients and lawyers
 */
const appointmentSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },
  
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Lawyer ID is required']
  },
  
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  
  timeSlot: {
    start: {
      type: String, // Format: "09:00"
      required: true
    },
    end: {
      type: String, // Format: "10:00"
      required: true
    }
  },
  
  consultationType: {
    type: String,
    enum: ['In-Person', 'Video Call', 'Phone Call'],
    required: [true, 'Consultation type is required']
  },
  
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  
  reason: {
    type: String,
    required: [true, 'Reason for appointment is required'],
    maxlength: [500, 'Reason cannot exceed 500 characters']
  },
  
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  
  lawyerNotes: {
    type: String,
    maxlength: [1000, 'Lawyer notes cannot exceed 1000 characters']
  },
  
  fee: {
    type: Number,
    required: true
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  
  cancellationReason: {
    type: String,
    maxlength: [500, 'Cancellation reason cannot exceed 500 characters']
  },
  
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  cancelledAt: {
    type: Date
  },
  
  confirmedAt: {
    type: Date
  },
  
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for faster queries
appointmentSchema.index({ clientId: 1, appointmentDate: 1 });
appointmentSchema.index({ lawyerId: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ appointmentDate: 1 });

// Prevent double booking - compound index
appointmentSchema.index(
  { lawyerId: 1, appointmentDate: 1, 'timeSlot.start': 1 },
  { 
    unique: true,
    partialFilterExpression: { 
      status: { $in: ['pending', 'confirmed'] } 
    }
  }
);

// Virtual for checking if appointment is in the past
appointmentSchema.virtual('isPast').get(function() {
  return this.appointmentDate < new Date();
});

// Virtual for checking if appointment is today
appointmentSchema.virtual('isToday').get(function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return this.appointmentDate >= today && this.appointmentDate < tomorrow;
});

// Virtual for checking if appointment is upcoming
appointmentSchema.virtual('isUpcoming').get(function() {
  return this.appointmentDate > new Date() && this.status === 'confirmed';
});

// Pre-save middleware to set fee from lawyer profile
appointmentSchema.pre('save', async function(next) {
  if (this.isNew && !this.fee) {
    const Lawyer = mongoose.model('Lawyer');
    const lawyer = await Lawyer.findOne({ userId: this.lawyerId });
    if (lawyer) {
      this.fee = lawyer.consultationFee;
    }
  }
  next();
});

// Method to check if appointment can be cancelled
appointmentSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const appointmentTime = this.appointmentDate;
  const hoursDifference = (appointmentTime - now) / (1000 * 60 * 60);
  
  // Can be cancelled if more than 2 hours before appointment
  return hoursDifference > 2 && ['pending', 'confirmed'].includes(this.status);
};

// Method to check if appointment can be confirmed
appointmentSchema.methods.canBeConfirmed = function() {
  return this.status === 'pending';
};

// Method to check if appointment can be completed
appointmentSchema.methods.canBeCompleted = function() {
  return this.status === 'confirmed' && this.isPast;
};

// Ensure virtuals are included when converting to JSON
appointmentSchema.set('toJSON', { virtuals: true });
appointmentSchema.set('toObject', { virtuals: true });

const Appointment = mongoose.model('Appointment', appointmentSchema);

export default Appointment;
