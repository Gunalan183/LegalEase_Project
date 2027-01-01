import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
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
  ArrowRight,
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
  const [step, setStep] = useState(1);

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

  const goToStep2 = () => {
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
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!selectedDate) {
      toast.error('Please select a date');
      setStep(1);
      return;
    }
    if (!formData.timeSlot) {
      toast.error('Please select a time slot');
      setStep(1);
      return;
    }
    if (!formData.consultationType) {
      toast.error('Please select consultation type');
      setStep(1);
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

  const steps = [
    { num: 1, title: 'Select Schedule', icon: Calendar },
    { num: 2, title: 'Your Details', icon: FileText }
  ];

  const selectedSummary = {
    date: selectedDate
      ? new Date(selectedDate).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        })
      : null,
    slot: formData.timeSlot ? `${formData.timeSlot.start} - ${formData.timeSlot.end}` : null,
    type: formData.consultationType || null
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-navy-700 mx-auto mb-4" />
          <p className="text-slate-500">Loading lawyer details...</p>
        </div>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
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
        <Link
          to={`/client/lawyers/${lawyer._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-900 bg-white border border-slate-200 px-4 py-2 rounded-full transition-all mb-6 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </Link>

        {/* Compact Lawyer Header */}
        <div className="flex items-center gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 mb-6">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-md">
            {lawyer.userId?.fullName?.charAt(0).toUpperCase() || 'L'}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-navy-900 truncate">{lawyer.userId?.fullName}</h1>
            <p className="text-sm text-slate-500 truncate">{lawyer.specialization?.join(', ')}</p>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-sm flex-shrink-0">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="font-bold text-navy-900">{lawyer.rating?.average?.toFixed(1) || '0.0'}</span>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-extrabold text-navy-900">₹{lawyer.consultationFee}</p>
            <p className="text-[11px] text-slate-400 font-medium">per session</p>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center mb-8 px-2">
          {steps.map((s, i) => {
            const isActive = step === s.num;
            const isDone = step > s.num;
            const Icon = s.icon;
            return (
              <div key={s.num} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      isDone
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                        : isActive
                          ? 'bg-navy-800 text-white shadow-lg shadow-navy-800/30 ring-4 ring-navy-100'
                          : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {isDone ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <div className="hidden sm:block">
                    <p className={`text-xs font-bold uppercase tracking-wide ${isActive ? 'text-navy-800' : isDone ? 'text-emerald-600' : 'text-slate-400'}`}>
                      Step {s.num}
                    </p>
                    <p className={`text-sm font-semibold ${isActive ? 'text-navy-900' : 'text-slate-500'}`}>{s.title}</p>
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 rounded ${step > s.num ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* ===== STEP 1: Schedule ===== */}
        {step === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); goToStep2(); }} className="space-y-6">
            {/* Select Date */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-navy-50 rounded-lg flex items-center justify-center">
                  <Calendar className="w-4.5 h-4.5 text-navy-700" />
                </div>
                <h3 className="text-lg font-bold text-navy-900">Select Date</h3>
              </div>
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
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 bg-navy-50 rounded-lg flex items-center justify-center">
                    <Clock className="w-4.5 h-4.5 text-navy-700" />
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">Select Time Slot</h3>
                </div>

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

            {/* Continue */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-lg shadow-navy-900/20"
              >
                Continue
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}

        {/* ===== STEP 2: Details ===== */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Selected schedule recap */}
            <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl text-white p-5 sm:p-6 shadow-lg shadow-navy-900/20">
              <p className="text-xs font-bold uppercase tracking-wider text-gold-300 mb-3">Your Selected Schedule</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/10 rounded-xl p-3">
                  <Calendar className="w-4 h-4 text-gold-400 mx-auto mb-1.5" />
                  <p className="text-[11px] text-navy-300">Date</p>
                  <p className="text-sm font-bold">{selectedSummary.date}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-3">
                  <Clock className="w-4 h-4 text-gold-400 mx-auto mb-1.5" />
                  <p className="text-[11px] text-navy-300">Time</p>
                  <p className="text-sm font-bold">{selectedSummary.slot}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-3">
                  <Video className="w-4 h-4 text-gold-400 mx-auto mb-1.5" />
                  <p className="text-[11px] text-navy-300">Type</p>
                  <p className="text-sm font-bold">{selectedSummary.type}</p>
                </div>
              </div>
            </div>

            {/* Reason & Notes */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-navy-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-4.5 h-4.5 text-navy-700" />
                </div>
                <h3 className="text-lg font-bold text-navy-900">Appointment Details</h3>
              </div>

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

            {/* Summary & Submit */}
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

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-bold py-3.5 px-4 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-navy-900/20"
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
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;
