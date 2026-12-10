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
  Filter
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Appointments</h1>
          <p className="text-gray-600">View and manage your legal consultations</p>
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
            <p className="text-gray-600 mb-6">
              {filterStatus === 'all' 
                ? 'You haven\'t booked any appointments yet'
                : `No ${filterStatus} appointments`
              }
            </p>
            <Link to="/client/lawyers" className="btn-primary inline-block">
              Find a Lawyer
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const ConsultationIcon = getConsultationIcon(appointment.consultationType);
              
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
                            {appointment.lawyerId?.fullName}
                          </h3>
                          <p className="text-sm text-gray-600">{appointment.lawyerId?.email}</p>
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

                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>Reason:</strong> {appointment.reason}
                      </p>
                      {appointment.notes && (
                        <p className="text-sm text-gray-700 mt-2">
                          <strong>Notes:</strong> {appointment.notes}
                        </p>
                      )}
                    </div>

                    {appointment.lawyerNotes && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-900">
                          <strong>Lawyer's Notes:</strong> {appointment.lawyerNotes}
                        </p>
                      </div>
                    )}

                    {appointment.cancellationReason && (
                      <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-sm text-red-900">
                          <strong>Cancellation Reason:</strong> {appointment.cancellationReason}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-end space-x-3">
                      {canBeCancelled(appointment) && (
                        <button
                          onClick={() => handleCancelClick(appointment)}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          <XCircle className="w-4 h-4 inline mr-2" />
                          Cancel Appointment
                        </button>
                      )}
                      
                      {appointment.status === 'confirmed' && !canBeCancelled(appointment) && (
                        <div className="text-sm text-gray-600 italic flex items-center">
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Cancel Appointment</h3>
              
              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  Are you sure you want to cancel your appointment with <strong>{selectedAppointment.lawyerId?.fullName}</strong>?
                </p>
                <p className="text-sm text-gray-600">
                  Date: {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at {selectedAppointment.timeSlot.start}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Cancellation *
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent"
                  placeholder="Please provide a reason..."
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="flex-1 btn-secondary"
                >
                  Keep Appointment
                </button>
                <button
                  onClick={handleCancelConfirm}
                  disabled={cancelling}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {cancelling ? (
                    <>
                      <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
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
