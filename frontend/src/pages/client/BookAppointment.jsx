import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  Phone,
  MapPin,
  FileText,
  CheckCircle,
  Loader2,
  ArrowLeft,
  Scale,
  Star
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

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchLawyer();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [lawyerId]);

  useEffect(() => {
    if (selectedDate) {
      const timeoutId = setTimeout(() => {
        fetchAvailableSlots();
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [selectedDate]);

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

  const inputClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  const sectionHeader = (icon, title) => (
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-9 h-9 bg-navy-50 rounded-lg flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-navy-700 mx-auto mb-4" />
          <p className="text-slate-500">Loading lawyer details...</p>
        </div>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500">Lawyer not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(`/client/lawyers/${lawyer._id}`)}
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-navy-900 mb-6 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </button>

        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white p-6 sm:p-8 mb-6 shadow-xl shadow-navy-900/20">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 w-48 h-48 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gold-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-gold-500/30 flex-shrink-0">
              {lawyer.userId?.fullName?.charAt(0).toUpperCase() || 'L'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gold-300 text-xs font-semibold uppercase tracking-wide mb-1">Book Appointment</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate">{lawyer.userId?.fullName}</h1>
              <p className="text-navy-100/80 text-sm mt-0.5 truncate">{lawyer.specialization?.join(', ')}</p>
            </div>
            <div className="hidden sm:block text-right flex-shrink-0">
              <div className="flex items-center justify-end gap-1.5 mb-1">
                <Star className="w-4 h-4 text-gold-400 fill-current" />
                <span className="font-bold">{lawyer.rating?.average?.toFixed(1) || '0.0'}</span>
              </div>
              <p className="text-2xl font-bold text-white">₹{lawyer.consultationFee}</p>
              <p className="text-xs text-navy-200">per session</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Select Date */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
            {sectionHeader(<Calendar className="w-4.5 h-4.5 text-navy-700" />, 'Select Date')}
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              min={getMinDate()}
              max={getMaxDate()}
              className={inputClass}
              required
            />
            <p className="text-xs text-slate-400 mt-2">
              You can book appointments up to 3 months in advance
            </p>
          </div>

          {/* Select Time Slot */}
          {selectedDate && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
              {sectionHeader(<Clock className="w-4.5 h-4.5 text-navy-700" />, 'Select Time Slot')}

              {loadingSlots ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-8 h-8 animate-spin text-navy-700" />
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="font-medium text-slate-500">No available slots for this date</p>
                  <p className="text-sm mt-1">Please select a different date</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {availableSlots.map((slot, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSlotSelect(slot)}
                      className={`p-3.5 border-2 rounded-xl transition-all ${
                        formData.timeSlot?.start === slot.start
                          ? 'border-navy-700 bg-navy-50 text-navy-900 shadow-sm'
                          : 'border-slate-200 hover:border-navy-300 bg-slate-50/50'
                      }`}
                    >
                      <div className="text-center">
                        <p className="font-bold text-sm">{slot.start}</p>
                        <p className="text-xs text-slate-500 mt-0.5">to {slot.end}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Consultation Type */}
          {formData.timeSlot && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
              <h3 className="text-lg font-bold text-navy-900 mb-4">Consultation Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {lawyer.consultationModes?.map((mode) => {
                  const icons = {
                    'In-Person': MapPin,
                    'Video Call': Video,
                    'Phone Call': Phone
                  };
                  const Icon = icons[mode] || MapPin;
                  const selected = formData.consultationType === mode;

                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, consultationType: mode }))}
                      className={`p-5 border-2 rounded-2xl transition-all ${
                        selected
                          ? 'border-navy-700 bg-navy-50 shadow-sm'
                          : 'border-slate-200 hover:border-navy-300 bg-slate-50/50'
                      }`}
                    >
                      <div className={`w-11 h-11 mx-auto mb-3 rounded-xl flex items-center justify-center ${
                        selected ? 'bg-navy-800 text-white' : 'bg-navy-50 text-navy-700'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className={`text-sm font-semibold text-center ${selected ? 'text-navy-900' : 'text-slate-600'}`}>{mode}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reason & Notes */}
          {formData.consultationType && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
              {sectionHeader(<FileText className="w-4.5 h-4.5 text-navy-700" />, 'Appointment Details')}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Reason for Appointment *
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    rows={4}
                    maxLength={500}
                    className={`${inputClass} resize-none`}
                    placeholder="Please describe the reason for this appointment..."
                    required
                  />
                  <p className="text-xs text-slate-400 mt-1.5 text-right">
                    {formData.reason.length}/500 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    maxLength={1000}
                    className={`${inputClass} resize-none`}
                    placeholder="Any additional information you'd like to share..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Summary & Submit */}
          {formData.consultationType && formData.reason && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
              <h3 className="text-lg font-bold text-navy-900 mb-4">Booking Summary</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-slate-500">Lawyer:</span>
                  <span className="font-semibold text-navy-900">{lawyer.userId?.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span className="font-semibold text-slate-800">
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Time:</span>
                  <span className="font-semibold text-slate-800">
                    {formData.timeSlot?.start} - {formData.timeSlot?.end}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Consultation Type:</span>
                  <span className="font-semibold text-slate-800">{formData.consultationType}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-slate-100">
                  <span className="text-navy-900 font-bold">Total Fee:</span>
                  <span className="text-xl font-bold text-navy-800">₹{lawyer.consultationFee}</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-2.5">
                <Scale className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                  <strong>Cancellation Policy:</strong> You can cancel this appointment up to 2 hours before the scheduled time.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-bold py-3.5 px-4 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-navy-900/20"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Booking...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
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
