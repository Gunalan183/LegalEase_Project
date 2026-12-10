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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Appointments</h1>
          <p className="text-gray-600">Manage your client appointments</p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {[
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'confirmed', label: 'Confirmed' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-6 py-4 font-medium text-sm border-b-2 whitespace-nowrap ${
                  filterStatus === tab.id
                    ? 'border-navy-600 text-navy-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-12 h-12 animate-spin text-navy-600" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Appointments Found</h3>
            <p className="text-gray-600">
              {filterStatus === 'all' 
                ? 'No appointments scheduled yet'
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
                <div key={appointment._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className="bg-navy-100 p-3 rounded-full">
                          <User className="w-6 h-6 text-navy-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 mb-1">
                            {appointment.clientId?.fullName}
                          </h3>
                          <p className="text-sm text-gray-600">{appointment.clientId?.email}</p>
                          <p className="text-sm text-gray-600">{appointment.clientId?.phone}</p>
                        </div>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-600">Date</p>
                          <p className="font-medium text-sm">
                            {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-600">Time</p>
                          <p className="font-medium text-sm">
                            {appointment.timeSlot.start} - {appointment.timeSlot.end}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <ConsultationIcon className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-600">Type</p>
                          <p className="font-medium text-sm">{appointment.consultationType}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className="text-lg">₹</span>
                        <div>
                          <p className="text-xs text-gray-600">Fee</p>
                          <p className="font-medium text-sm">₹{appointment.fee}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>Client's Reason:</strong> {appointment.reason}
                      </p>
                      {appointment.notes && (
                        <p className="text-sm text-gray-700">
                          <strong>Additional Notes:</strong> {appointment.notes}
                        </p>
                      )}
                    </div>

                    {appointment.lawyerNotes && (
                      <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-900">
                          <strong>Your Notes:</strong> {appointment.lawyerNotes}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-end space-x-3">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleConfirm(appointment._id)}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium flex items-center"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            Confirm
                          </button>
                          <button
                            onClick={() => handleRejectClick(appointment)}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium flex items-center"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Reject
                          </button>
                        </>
                      )}

                      {appointment.status === 'confirmed' && appointmentPast && (
                        <button
                          onClick={() => handleCompleteClick(appointment)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium flex items-center"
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
