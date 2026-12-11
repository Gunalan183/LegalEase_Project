import { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  User,
  MapPin,
  Video,
  Phone,
  CheckCircle,
  XCircle,
  FileText,
  Loader2,
  Check,
  X,
  Scale
} from 'lucide-react';
import {
  getAppointments,
  confirmAppointment,
  rejectAppointment,
  completeAppointment
} from '../../services/appointmentService';
import toast from 'react-hot-toast';

const LawyerAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [processing, setProcessing] = useState(false);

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

  const handleConfirm = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to confirm this appointment?')) return;

    try {
      await confirmAppointment(appointmentId);
      toast.success('Appointment confirmed successfully');
      fetchAppointments();
    } catch (error) {
      toast.error(error.message || 'Failed to confirm appointment');
    }
  };

  const handleRejectClick = (appointment) => {
    setSelectedAppointment(appointment);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    try {
      await rejectAppointment(selectedAppointment._id, rejectReason);
      toast.success('Appointment rejected');
      setShowRejectModal(false);
      fetchAppointments();
    } catch (error) {
      toast.error(error.message || 'Failed to reject appointment');
    } finally {
      setProcessing(false);
    }
  };

  const handleCompleteClick = (appointment) => {
    setSelectedAppointment(appointment);
    setCompletionNotes('');
    setShowCompleteModal(true);
  };

  const handleCompleteConfirm = async () => {
    setProcessing(true);
    try {
      await completeAppointment(selectedAppointment._id, completionNotes);
      toast.success('Appointment marked as completed');
      setShowCompleteModal(false);
      fetchAppointments();
    } catch (error) {
      toast.error(error.message || 'Failed to complete appointment');
    } finally {
      setProcessing(false);
    }
  };

  const isPast = (appointment) => {
    return new Date(appointment.appointmentDate) < new Date();
  };

  const filters = [
    { id: 'all', label: 'All', count: appointments.length },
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

          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Appointments</h1>
              <p className="text-navy-100/80 text-sm mt-1">Manage your client appointments and schedule</p>
            </div>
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
                {tab.id === 'all' && tab.count > 0 && (
                  <span className={`ml-1.5 text-xs ${filterStatus === tab.id ? 'text-gold-300' : 'text-slate-400'}`}>
                    ({tab.count})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-4" />
            <p className="text-slate-500">Loading appointments...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No Appointments Found</h3>
            <p className="text-slate-500 text-sm">
              {filterStatus === 'all'
                ? 'You have no appointments scheduled yet'
                : `No ${filterStatus} appointments`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const ConsultationIcon = getConsultationIcon(appointment.consultationType);
              const appointmentPast = isPast(appointment);

              return (
                <div
                  key={appointment._id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-navy-200 transition-all overflow-hidden"
                >
                  <div className="p-5 sm:p-6">
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-navy-700 to-navy-900 rounded-xl flex items-center justify-center flex-shrink-0">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold text-navy-900 mb-0.5">
                            {appointment.clientId?.fullName}
                          </h3>
                          <div className="space-y-0.5">
                            <p className="text-sm text-slate-500 break-all">{appointment.clientId?.email}</p>
                            <p className="text-sm text-slate-500">{appointment.clientId?.phone}</p>
                          </div>
                        </div>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>

                    {/* Appointment Details Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5 pb-5 border-b border-slate-100">
                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <Calendar className="w-4.5 h-4.5 text-blue-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Date</p>
                          <p className="font-semibold text-sm text-slate-800">
                            {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <Clock className="w-4.5 h-4.5 text-purple-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Time</p>
                          <p className="font-semibold text-sm text-slate-800">
                            {appointment.timeSlot.start} - {appointment.timeSlot.end}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-3">
                        <ConsultationIcon className="w-4.5 h-4.5 text-gold-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Type</p>
                          <p className="font-semibold text-sm text-slate-800">{appointment.consultationType}</p>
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

                    {/* Client's Reason */}
                    <div className="mb-4">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                        Reason for Consultation
                      </label>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                        <p className="text-sm text-slate-600">{appointment.reason}</p>
                        {appointment.notes && (
                          <p className="text-sm text-slate-600 mt-2 pt-2 border-t border-slate-200">
                            <span className="font-medium text-slate-700">Additional Notes:</span> {appointment.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Lawyer Notes */}
                    {appointment.lawyerNotes && (
                      <div className="mb-4">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                          Your Notes
                        </label>
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                          <p className="text-sm text-blue-900">{appointment.lawyerNotes}</p>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleConfirm(appointment._id)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors text-sm font-semibold"
                          >
                            <Check className="w-4 h-4" />
                            Confirm
                          </button>
                          <button
                            onClick={() => handleRejectClick(appointment)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-xl transition-colors text-sm font-semibold"
                          >
                            <X className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}

                      {appointment.status === 'confirmed' && appointmentPast && (
                        <button
                          onClick={() => handleCompleteClick(appointment)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-800 hover:bg-navy-900 text-white rounded-xl transition-colors text-sm font-semibold"
                        >
                          <FileText className="w-4 h-4" />
                          Mark as Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && selectedAppointment && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-4">
                <XCircle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2">Reject Appointment</h3>

              <div className="mb-5">
                <p className="text-slate-600 mb-1.5">
                  Client: <strong className="text-navy-900">{selectedAppointment.clientId?.fullName}</strong>
                </p>
                <p className="text-sm text-slate-500">
                  Date: {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at {selectedAppointment.timeSlot.start}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Reason for Rejection *
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white resize-none"
                  placeholder="Please provide a reason..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowRejectModal(false)}
                  disabled={processing}
                  className="flex-1 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectConfirm}
                  disabled={processing}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Rejecting...
                    </>
                  ) : (
                    'Confirm Rejection'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Complete Modal */}
        {showCompleteModal && selectedAppointment && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2">Complete Appointment</h3>

              <div className="mb-5">
                <p className="text-slate-600 mb-1.5">
                  Client: <strong className="text-navy-900">{selectedAppointment.clientId?.fullName}</strong>
                </p>
                <p className="text-sm text-slate-500">
                  Date: {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at {selectedAppointment.timeSlot.start}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Completion Notes (Optional)
                </label>
                <textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white resize-none"
                  placeholder="Add any notes about the consultation..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCompleteModal(false)}
                  disabled={processing}
                  className="flex-1 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCompleteConfirm}
                  disabled={processing}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Mark as Completed'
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

export default LawyerAppointments;
