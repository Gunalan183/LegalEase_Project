import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  User, 
  FileText, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Briefcase,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAppointments } from '../../services/appointmentService';
import toast from 'react-hot-toast';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await getAppointments({ limit: 5 });
      const appointmentsList = response.data.appointments || [];
      setAppointments(appointmentsList);
      
      // Calculate stats
      const stats = {
        total: appointmentsList.length,
        pending: appointmentsList.filter(a => a.status === 'pending').length,
        confirmed: appointmentsList.filter(a => a.status === 'confirmed').length,
        completed: appointmentsList.filter(a => a.status === 'completed').length
      };
      setStats(stats);
    } catch (error) {
      toast.error(error.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, text: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
      confirmed: { icon: CheckCircle, text: 'Confirmed', className: 'bg-green-100 text-green-800' },
      completed: { icon: CheckCircle, text: 'Completed', className: 'bg-blue-100 text-blue-800' },
      cancelled: { icon: XCircle, text: 'Cancelled', className: 'bg-red-100 text-red-800' },
      rejected: { icon: XCircle, text: 'Rejected', className: 'bg-red-100 text-red-800' }
    };
    
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.className}`}>
        <Icon className="w-3 h-3 mr-1" />
        {badge.text}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.fullName}!
          </h1>
          <p className="text-gray-600">Here's what's happening with your legal consultations</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Appointments</p>
                <p className="text-3xl font-bold text-navy-600">{stats.total}</p>
              </div>
              <Calendar className="w-10 h-10 text-navy-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Confirmed</p>
                <p className="text-3xl font-bold text-green-600">{stats.confirmed}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-blue-600">{stats.completed}</p>
              </div>
              <FileText className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/client/lawyers"
            className="bg-gradient-to-br from-navy-600 to-navy-800 text-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <Briefcase className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">Find a Lawyer</h3>
            <p className="text-sm opacity-90">Browse verified lawyers and book consultations</p>
          </Link>

          <Link
            to="/client/appointments"
            className="bg-gradient-to-br from-gold-500 to-gold-600 text-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <Calendar className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">My Appointments</h3>
            <p className="text-sm opacity-90">View and manage your appointments</p>
          </Link>

          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg shadow-md p-6 opacity-50 cursor-not-allowed">
            <FileText className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">My Cases</h3>
            <p className="text-sm opacity-90">Track your legal cases (Coming Soon)</p>
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Recent Appointments</h2>
              <Link to="/client/appointments" className="text-sm text-navy-600 hover:text-navy-800 font-medium">
                View All →
              </Link>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-navy-600" />
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Appointments Yet</h3>
                <p className="text-gray-600 mb-4">Start by finding a lawyer and booking your first consultation</p>
                <Link to="/client/lawyers" className="btn-primary inline-block">
                  Find a Lawyer
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div key={appointment._id} className="border border-gray-200 rounded-lg p-4 hover:border-navy-300 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-3">
                        <div className="bg-navy-100 p-2 rounded-full">
                          <User className="w-5 h-5 text-navy-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{appointment.lawyerId?.fullName}</h3>
                          <p className="text-sm text-gray-600">{appointment.consultationType}</p>
                        </div>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Date</p>
                        <p className="font-medium">
                          {new Date(appointment.appointmentDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Time</p>
                        <p className="font-medium">
                          {appointment.timeSlot.start} - {appointment.timeSlot.end}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-700">
                        <strong>Reason:</strong> {appointment.reason}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
