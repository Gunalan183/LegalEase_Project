import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  MapPin,
  Video,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Search,
  Scale
} from 'lucide-react';
import { getAppointments, cancelAppointment } from '../../services/appointmentService';
import toast from 'react-hot-toast';

const ClientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const filters = filterStatus !== 'all' ? { status: filterStatus } : {};
      const response = await getAppointments(filters);
      setAppointments(response.data.appointments || []);
    } catch (error) {
      toast.error(error.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAppointments();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [filterStatus]);

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, text: 'Pending', className: 'bg-amber-50 text-amber-700 border-amber-200' },
      confirmed: { icon: CheckCircle, text: 'Confirmed', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      completed: { icon: CheckCircle, text: 'Completed', className: 'bg-blue-50 text-blue-700 border-blue-200' },
      cancelled: { icon: XCircle, text: 'Cancelled', className: 'bg-red-50 text-red-700 border-red-200' },
      rejected: { icon: XCircle, text: 'Rejected', className: 'bg-red-50 text-red-700 border-red-200' }
    };

    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${badge.className}`}>
        <Icon className="w-3.5 h-3.5" />
        {badge.text}
      </span>
    );
  };

  const getConsultationIcon = (type) => {
    const icons = {
      'In-Person': MapPin,
      'Video Call': Video,
      'Phone Call': Phone
    };
    return icons[type] || MapPin;
  };

  const canBeCancelled = (appointment) => {
    const appointmentTime = new Date(appointment.appointmentDate);
    const now = new Date();
    const hoursDifference = (appointmentTime - now) / (1000 * 60 * 60);

    return hoursDifference > 2 && ['pending', 'confirmed'].includes(appointment.status);
  };

  const handleCancelClick = (appointment) => {
    setSelectedAppointment(appointment);
    setCancelReason('');
    setShowCancelModal(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a reason for cancellation');
      return;
    }

    setCancelling(true);
    try {
      await cancelAppointment(selectedAppointment._id, cancelReason);
      toast.success('Appointment cancelled successfully');
      setShowCancelModal(false);
      fetchAppointments();
    } catch (error) {
      toast.error(error.message || 'Failed to cancel appointment');
    } finally {
      setCancelling(false);
    }
  };

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white px-6 py-6 sm:px-10 sm:py-8 mb-8 shadow-xl shadow-navy-900/20">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">My Appointments</h1>
                <p className="text-navy-100/80 text-sm mt-1">View and manage your legal consultations</p>
              </div>
            </div>

            <Link
              to="/client/lawyers"
              className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-gold-500/25 hover:shadow-lg self-start sm:self-auto"
            >
              <Search className="w-4 h-4" />
              Find a Lawyer
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6 p-2">
          <div className="flex gap-1 overflow-x-auto">
            {filters.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-all ${
                  filterStatus === tab.id
                    ? 'bg-navy-800 text-white shadow-md shadow-navy-900/20'
                    : 'text-slate-500 hover:text-navy-800 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-navy-600 mb-4" />
            <p className="text-slate-500">Loading your appointments...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No Appointments Found</h3>
            <p className="text-slate-500 mb-6">
              {filterStatus === 'all'
                ? "You haven't booked any appointments yet"
                : `No ${filterStatus} appointments`
              }
            </p>
            <Link
              to="/client/lawyers"
              className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
            >
              <Search className="w-5 h-5" />
              Find a Lawyer
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const ConsultationIcon = getConsultationIcon(appointment.consultationType);

              return (
                <div
                  key={appointment._id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md hover:border-navy-200 transition-all"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-navy-700 to-navy-900 rounded-xl flex items-center justify-center flex-shrink-0">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold text-navy-900 mb-0.5 truncate">
                            {appointment.lawyerId?.fullName}
                          </h3>
                          <p className="text-sm text-slate-500 truncate">{appointment.lawyerId?.email}</p>
                        </div>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Date</p>
                          <p className="font-semibold text-sm text-slate-800 truncate">
                            {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <Clock className="w-5 h-5 text-purple-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Time</p>
                          <p className="font-semibold text-sm text-slate-800 truncate">
                            {appointment.timeSlot.start} - {appointment.timeSlot.end}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <ConsultationIcon className="w-5 h-5 text-gold-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Type</p>
                          <p className="font-semibold text-sm text-slate-800 truncate">{appointment.consultationType}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <span className="text-emerald-600 font-bold text-sm flex-shrink-0">₹</span>
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Fee</p>
                          <p className="font-semibold text-sm text-slate-800">₹{appointment.fee}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 p-3.5 bg-slate-50 rounded-xl">
                      <p className="text-sm text-slate-600">
                        <strong className="text-slate-800">Reason:</strong> {appointment.reason}
                      </p>
                      {appointment.notes && (
                        <p className="text-sm text-slate-600 mt-2">
                          <strong className="text-slate-800">Notes:</strong> {appointment.notes}
                        </p>
                      )}
                    </div>

                    {appointment.lawyerNotes && (
                      <div className="mb-4 p-3.5 bg-blue-50 rounded-xl border border-blue-200">
                        <p className="text-sm text-blue-900">
                          <strong>Lawyer's Notes:</strong> {appointment.lawyerNotes}
                        </p>
                      </div>
                    )}

                    {appointment.cancellationReason && (
                      <div className="mb-4 p-3.5 bg-red-50 rounded-xl border border-red-200">
                        <p className="text-sm text-red-900">
                          <strong>Cancellation Reason:</strong> {appointment.cancellationReason}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-end">
                      {canBeCancelled(appointment) && (
                        <button
                          onClick={() => handleCancelClick(appointment)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition-colors text-sm font-semibold"
                        >
                          <XCircle className="w-4 h-4" />
                          Cancel Appointment
                        </button>
                      )}

                      {appointment.status === 'confirmed' && !canBeCancelled(appointment) && (
                        <div className="text-sm text-slate-400 italic flex items-center">
                          <AlertCircle className="w-4 h-4 mr-2" />
                          Cannot cancel (less than 2 hours before appointment)
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && selectedAppointment && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-4">
                <XCircle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2">Cancel Appointment</h3>

              <div className="mb-5">
                <p className="text-slate-600 mb-2">
                  Are you sure you want to cancel your appointment with <strong className="text-navy-900">{selectedAppointment.lawyerId?.fullName}</strong>?
                </p>
                <p className="text-sm text-slate-500">
                  Date: {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at {selectedAppointment.timeSlot.start}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Reason for Cancellation *
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white"
                  placeholder="Please provide a reason..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="flex-1 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl transition-colors"
                >
                  Keep Appointment
                </button>
                <button
                  onClick={handleCancelConfirm}
                  disabled={cancelling}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors"
                >
                  {cancelling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    'Confirm Cancellation'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientAppointments;
