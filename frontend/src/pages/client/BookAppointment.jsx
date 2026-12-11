import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Video, 
  Phone, 
  MapPin, 
  User,
  FileText,
  CheckCircle,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import { getLawyerByUserId } from '../../services/lawyerService';
import { getAvailableSlots, createAppointment } from '../../services/appointmentService';
import toast from 'react-hot-toast';

const BookAppointment = () => {
  const { lawyerId } = useParams(); // This is actually the User ID
  const navigate = useNavigate();
  
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  
  const [formData, setFormData] = useState({
    timeSlot: null,
    consultationType: '',
    reason: '',
    notes: ''
  });

  useEffect(() => {
    fetchLawyer();
  }, [lawyerId]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDate]);

  const fetchLawyer = async () => {
    try {
      setLoading(true);
      const response = await getLawyerByUserId(lawyerId); // Use User ID to fetch lawyer
      setLawyer(response.data.lawyer);
    } catch (error) {
      toast.error(error.message || 'Failed to load lawyer details');
      navigate('/client/lawyers');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      setLoadingSlots(true);
      const response = await getAvailableSlots(lawyerId, selectedDate);
      setAvailableSlots(response.data.availableSlots || []);
    } catch (error) {
      toast.error(error.message || 'Failed to load available slots');
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setFormData(prev => ({ ...prev, timeSlot: null }));
  };

  const handleSlotSelect = (slot) => {
    setFormData(prev => ({ ...prev, timeSlot: slot }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!selectedDate) {
      toast.error('Please select a date');
      return;
    }
    if (!formData.timeSlot) {
      toast.error('Please select a time slot');
      return;
    }
    if (!formData.consultationType) {
      toast.error('Please select consultation type');
      return;
    }
    if (!formData.reason.trim()) {
      toast.error('Please provide a reason for appointment');
      return;
    }

    setSubmitting(true);

    try {
      const appointmentData = {
        lawyerId: lawyer.userId._id,
        appointmentDate: selectedDate,
        timeSlot: formData.timeSlot,
        consultationType: formData.consultationType,
        reason: formData.reason,
        notes: formData.notes
      };

      await createAppointment(appointmentData);
      toast.success('Appointment booked successfully!');
      navigate('/client/appointments');
    } catch (error) {
      toast.error(error.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Get maximum date (3 months from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    return maxDate.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-navy-600" />
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Lawyer not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(`/client/lawyers/${lawyer._id}`)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile
        </button>

        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Book Appointment</h1>
          <div className="flex items-center space-x-4">
            <div className="bg-navy-100 p-3 rounded-full">
              <User className="w-6 h-6 text-navy-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{lawyer.userId?.fullName}</h2>
              <p className="text-gray-600">{lawyer.specialization?.join(', ')}</p>
              <p className="text-lg font-bold text-navy-600 mt-1">₹{lawyer.consultationFee} per session</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Select Date */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <Calendar className="w-5 h-5 text-navy-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Select Date</h3>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              min={getMinDate()}
              max={getMaxDate()}
              className="input-field"
              required
            />
            <p className="text-sm text-gray-500 mt-2">
              You can book appointments up to 3 months in advance
            </p>
          </div>

          {/* Select Time Slot */}
          {selectedDate && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <Clock className="w-5 h-5 text-navy-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Select Time Slot</h3>
              </div>

              {loadingSlots ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-navy-600" />
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p>No available slots for this date</p>
                  <p className="text-sm mt-2">Please select a different date</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {availableSlots.map((slot, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSlotSelect(slot)}
                      className={`p-3 border-2 rounded-lg transition-colors ${
                        formData.timeSlot?.start === slot.start
                          ? 'border-navy-600 bg-navy-50 text-navy-900'
                          : 'border-gray-300 hover:border-navy-300'
                      }`}
                    >
                      <div className="text-center">
                        <p className="font-semibold">{slot.start}</p>
                        <p className="text-xs text-gray-600">to {slot.end}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Consultation Type */}
          {formData.timeSlot && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Consultation Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {lawyer.consultationModes?.map((mode) => {
                  const icons = {
                    'In-Person': MapPin,
                    'Video Call': Video,
                    'Phone Call': Phone
                  };
                  const Icon = icons[mode] || MapPin;

                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, consultationType: mode }))}
                      className={`p-4 border-2 rounded-lg transition-colors ${
                        formData.consultationType === mode
                          ? 'border-navy-600 bg-navy-50'
                          : 'border-gray-300 hover:border-navy-300'
                      }`}
                    >
                      <Icon className="w-6 h-6 mx-auto mb-2 text-navy-600" />
                      <p className="text-sm font-medium text-center">{mode}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reason & Notes */}
          {formData.consultationType && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <FileText className="w-5 h-5 text-navy-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Appointment Details</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Appointment *
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    rows={4}
                    maxLength={500}
                    className="input-field"
                    placeholder="Please describe the reason for this appointment..."
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {formData.reason.length}/500 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    maxLength={1000}
                    className="input-field"
                    placeholder="Any additional information you'd like to share..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Summary & Submit */}
          {formData.consultationType && formData.reason && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Lawyer:</span>
                  <span className="font-semibold">{lawyer.userId?.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-semibold">
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time:</span>
                  <span className="font-semibold">
                    {formData.timeSlot?.start} - {formData.timeSlot?.end}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Consultation Type:</span>
                  <span className="font-semibold">{formData.consultationType}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-gray-200">
                  <span className="text-gray-900 font-semibold">Total Fee:</span>
                  <span className="text-xl font-bold text-navy-600">₹{lawyer.consultationFee}</span>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  <strong>Cancellation Policy:</strong> You can cancel this appointment up to 2 hours before the scheduled time.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-primary flex items-center justify-center"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Booking...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Confirm Booking
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;
