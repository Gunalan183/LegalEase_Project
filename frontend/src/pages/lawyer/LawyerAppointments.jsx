import { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Phone,
  CheckCircle,
  XCircle,
  FileText,
  Loader2,
  Check,
  X,
  Scale,
  CalendarDays,
  IndianRupee,
  MessageSquare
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

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    completed: appointments.filter(a => a.status === 'completed').length
  };

  const statCards = [
    { label: 'Total', value: stats.total, icon: CalendarDays, chip: 'bg-blue-50 text-blue-600', bar: 'bg-blue-500' },
    { label: 'Pending', value: stats.pending, icon: Clock, chip: 'bg-amber-50 text-amber-600', bar: 'bg-amber-500' },
    { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle, chip: 'bg-emerald-50 text-emerald-600', bar: 'bg-emerald-500' },
    { label: 'Completed', value: stats.completed, icon: FileText, chip: 'bg-indigo-50 text-indigo-600', bar: 'bg-indigo-500' }
  ];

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
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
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

        {/* Stats */}
        {!loading && appointments.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-6">
            {statCards.map(({ label, value, icon: Icon, chip, bar }) => (
              <div key={label} className="group bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all">
                <div className={`h-1.5 ${bar}`} />
                <div className="p-4 sm:p-5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${chip}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-none mb-1">{value}</p>
                  <p className="text-sm text-slate-500 font-medium">{label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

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
                {tab.id === 'all' && stats.total > 0 && (
                  <span className={`ml-1.5 text-xs ${filterStatus === tab.id ? 'text-gold-300' : 'text-slate-400'}`}>
                    ({stats.total})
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
              const dateObj = new Date(appointment.appointmentDate);

              return (
                <div
                  key={appointment._id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-navy-200 transition-all overflow-hidden"
                >
                  <div className="p-5 sm:p-6">
                    {/* Top row: client + status */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                          {appointment.clientId?.fullName?.charAt(0)?.toUpperCase() || 'C'}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold text-navy-900 truncate">
                            {appointment.clientId?.fullName || 'Client'}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-slate-500 mt-0.5">
                            {appointment.clientId?.email && <span className="truncate">{appointment.clientId.email}</span>}
                            {appointment.clientId?.phone && <span>{appointment.clientId.phone}</span>}
                          </div>
                        </div>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>

                    {/* Meta chips */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        {dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {appointment.timeSlot?.start} - {appointment.timeSlot?.end}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold">
                        <ConsultationIcon className="w-3.5 h-3.5" />
                        {appointment.consultationType}
                      </span>
                      {appointment.fee != null && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          <IndianRupee className="w-3.5 h-3.5" />
                          {appointment.fee}
                        </span>
                      )}
                    </div>

                    {/* Reason */}
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-4">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        Reason for Consultation
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">{appointment.reason}</p>
                      {appointment.notes && (
                        <p className="text-sm text-slate-600 mt-2.5 pt-2.5 border-t border-slate-200 leading-relaxed">
                          <span className="font-medium text-slate-700">Additional Notes:</span> {appointment.notes}
                        </p>
                      )}
                    </div>

                    {/* Lawyer notes */}
                    {appointment.lawyerNotes && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                        <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1.5">Your Notes</p>
                        <p className="text-sm text-blue-900 leading-relaxed">{appointment.lawyerNotes}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleRejectClick(appointment)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-xl transition-colors text-sm font-semibold"
                          >
                            <X className="w-4 h-4" />
                            Reject
                          </button>
                          <button
                            onClick={() => handleConfirm(appointment._id)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors text-sm font-semibold shadow-md shadow-emerald-600/20"
                          >
                            <Check className="w-4 h-4" />
                            Confirm
                          </button>
                        </>
                      )}

                      {appointment.status === 'confirmed' && appointmentPast && (
                        <button
                          onClick={() => handleCompleteClick(appointment)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-800 hover:bg-navy-900 text-white rounded-xl transition-colors text-sm font-semibold shadow-md shadow-navy-900/20"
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
