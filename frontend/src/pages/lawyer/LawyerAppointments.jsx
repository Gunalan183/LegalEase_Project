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
  X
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

  useEffect(() => {
    fetchAppointments();
  }, [filterStatus]);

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

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, text: 'Pending', className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      confirmed: { icon: CheckCircle, text: 'Confirmed', className: 'bg-green-100 text-green-800 border-green-300' },
      completed: { icon: CheckCircle, text: 'Completed', className: 'bg-blue-100 text-blue-800 border-blue-300' },
      cancelled: { icon: XCircle, text: 'Cancelled', className: 'bg-red-100 text-red-800 border-red-300' },
      rejected: { icon: XCircle, text: 'Rejected', className: 'bg-red-100 text-red-800 border-red-300' }
    };
    
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${badge.className}`}>
        <Icon className="w-4 h-4 mr-2" />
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Appointments</h1>
          <p className="text-gray-600">Manage your client appointments and schedule</p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {[
              { id: 'all', label: 'All', count: appointments.length },
              { id: 'pending', label: 'Pending' },
              { id: 'confirmed', label: 'Confirmed' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-6 py-3.5 font-medium text-sm border-b-2 whitespace-nowrap transition-colors ${
                  filterStatus === tab.id
                    ? 'border-navy-600 text-navy-600 bg-navy-50/50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-10 h-10 animate-spin text-navy-600 mb-3" />
            <p className="text-gray-600">Loading appointments...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-12 text-center">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Appointments Found</h3>
            <p className="text-gray-600 text-sm">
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
                <div key={appointment._id} className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-6">
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
                      <div className="flex items-start gap-4">
                        <div className="bg-navy-100 p-3 rounded-lg flex-shrink-0">
                          <User className="w-6 h-6 text-navy-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {appointment.clientId?.fullName}
                          </h3>
                          <div className="space-y-0.5">
                            <p className="text-sm text-gray-600">{appointment.clientId?.email}</p>
                            <p className="text-sm text-gray-600">{appointment.clientId?.phone}</p>
                          </div>
                        </div>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>

                    {/* Appointment Details Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5 pb-5 border-b border-gray-100">
                      <div>
                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                          <Calendar className="w-4 h-4" />
                          <span className="text-xs font-medium uppercase tracking-wide">Date</span>
                        </div>
                        <p className="font-semibold text-gray-900 text-sm">
                          {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs font-medium uppercase tracking-wide">Time</span>
                        </div>
                        <p className="font-semibold text-gray-900 text-sm">
                          {appointment.timeSlot.start} - {appointment.timeSlot.end}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                          <ConsultationIcon className="w-4 h-4" />
                          <span className="text-xs font-medium uppercase tracking-wide">Type</span>
                        </div>
                        <p className="font-semibold text-gray-900 text-sm">{appointment.consultationType}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                          <span className="text-sm font-bold">₹</span>
                          <span className="text-xs font-medium uppercase tracking-wide">Fee</span>
                        </div>
                        <p className="font-semibold text-gray-900 text-sm">₹{appointment.fee}</p>
                      </div>
                    </div>

                    {/* Client's Reason */}
                    <div className="mb-4">
                      <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2 block">
                        Reason for Consultation
                      </label>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-sm text-gray-700">{appointment.reason}</p>
                        {appointment.notes && (
                          <p className="text-sm text-gray-700 mt-2 pt-2 border-t border-gray-200">
                            <span className="font-medium">Additional Notes:</span> {appointment.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Lawyer Notes */}
                    {appointment.lawyerNotes && (
                      <div className="mb-4">
                        <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2 block">
                          Your Notes
                        </label>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p className="text-sm text-gray-900">{appointment.lawyerNotes}</p>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleConfirm(appointment._id)}
                            className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors text-sm font-medium"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            Confirm
                          </button>
                          <button
                            onClick={() => handleRejectClick(appointment)}
                            className="inline-flex items-center px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg transition-colors text-sm font-medium"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Reject
                          </button>
                        </>
                      )}

                      {appointment.status === 'confirmed' && appointmentPast && (
                        <button
                          onClick={() => handleCompleteClick(appointment)}
                          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          <FileText className="w-4 h-4 mr-2" />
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Appointment</h3>
              
              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  Client: <strong>{selectedAppointment.clientId?.fullName}</strong>
                </p>
                <p className="text-sm text-gray-600">
                  Date: {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at {selectedAppointment.timeSlot.start}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Rejection *
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent"
                  placeholder="Please provide a reason..."
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowRejectModal(false)}
                  disabled={processing}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectConfirm}
                  disabled={processing}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Complete Appointment</h3>
              
              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  Client: <strong>{selectedAppointment.clientId?.fullName}</strong>
                </p>
                <p className="text-sm text-gray-600">
                  Date: {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at {selectedAppointment.timeSlot.start}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Completion Notes (Optional)
                </label>
                <textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent"
                  placeholder="Add any notes about the consultation..."
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowCompleteModal(false)}
                  disabled={processing}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCompleteConfirm}
                  disabled={processing}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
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
