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
  Loader2,
  Search,
  ArrowRight,
  MessageSquare,
  Star,
  MapPin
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
      pending: { icon: Clock, text: 'Pending', className: 'bg-amber-100 text-amber-700 border-amber-200' },
      confirmed: { icon: CheckCircle, text: 'Confirmed', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      completed: { icon: CheckCircle, text: 'Completed', className: 'bg-blue-100 text-blue-700 border-blue-200' },
      cancelled: { icon: XCircle, text: 'Cancelled', className: 'bg-red-100 text-red-700 border-red-200' },
      rejected: { icon: XCircle, text: 'Rejected', className: 'bg-red-100 text-red-700 border-red-200' }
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

  const getCurrentGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section - More Personal */}
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-navy-900 mb-2">
                {getCurrentGreeting()}, {user?.fullName?.split(' ')[0]}! 👋
              </h1>
              <p className="text-gray-600 text-lg">Here's your legal consultation dashboard</p>
            </div>
            <Link
              to="/client/lawyers"
              className="inline-flex items-center gap-2 bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-navy-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Search className="w-5 h-5" />
              Find a Lawyer
            </Link>
          </div>
        </div>

        {/* Stats Cards - More Visual */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-sm text-gray-600 mb-1">Total Appointments</p>
            <p className="text-3xl font-bold text-navy-900">{stats.total}</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-sm border border-amber-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <p className="text-sm text-amber-700 mb-1">Pending Review</p>
            <p className="text-3xl font-bold text-amber-900">{stats.pending}</p>
          </div>

          <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl shadow-sm border border-emerald-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <p className="text-sm text-emerald-700 mb-1">Confirmed</p>
            <p className="text-3xl font-bold text-emerald-900">{stats.confirmed}</p>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-sm border border-blue-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-blue-700 mb-1">Completed</p>
            <p className="text-3xl font-bold text-blue-900">{stats.completed}</p>
          </div>
        </div>

        {/* Quick Actions - More Engaging */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/client/lawyers"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:border-navy-200 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-navy-100 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="w-14 h-14 bg-navy-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-navy-900 group-hover:scale-110 transition-all">
                <Search className="w-7 h-7 text-navy-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2 group-hover:text-navy-700 transition-colors">Find a Lawyer</h3>
              <p className="text-gray-600 mb-4">Browse 500+ verified lawyers across all specializations</p>
              <div className="flex items-center gap-2 text-navy-600 font-semibold group-hover:gap-3 transition-all">
                <span>Start searching</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          <Link
            to="/client/appointments"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:border-gold-200 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold-100 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="w-14 h-14 bg-gold-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-gold-500 group-hover:scale-110 transition-all">
                <Calendar className="w-7 h-7 text-gold-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2 group-hover:text-gold-700 transition-colors">My Appointments</h3>
              <p className="text-gray-600 mb-4">View, manage, and track all your consultations</p>
              <div className="flex items-center gap-2 text-gold-600 font-semibold group-hover:gap-3 transition-all">
                <span>View appointments</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          <Link
            to="/client/cases"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:border-blue-200 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-500 group-hover:scale-110 transition-all">
                <Briefcase className="w-7 h-7 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2 group-hover:text-blue-700 transition-colors">My Cases</h3>
              <p className="text-gray-600 mb-4">Track ongoing legal cases and their progress</p>
              <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all">
                <span>View cases</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Appointments - More Visual */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-navy-900 mb-1">Recent Appointments</h2>
                <p className="text-sm text-gray-600">Your latest consultations and bookings</p>
              </div>
              <Link 
                to="/client/appointments" 
                className="inline-flex items-center gap-2 text-navy-600 hover:text-navy-800 font-semibold transition-colors group"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-10 h-10 animate-spin text-navy-600 mb-4" />
                <p className="text-gray-600">Loading your appointments...</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-2">No Appointments Yet</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Ready to get legal help? Browse our verified lawyers and book your first consultation.
                </p>
                <Link 
                  to="/client/lawyers" 
                  className="inline-flex items-center gap-2 bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-navy-800 transition-all shadow-md hover:shadow-lg"
                >
                  <Search className="w-5 h-5" />
                  Find a Lawyer
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div 
                    key={appointment._id} 
                    className="group border-2 border-gray-100 rounded-xl p-5 hover:border-navy-200 hover:shadow-md transition-all bg-gradient-to-br from-white to-gray-50/50"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 bg-gradient-to-br from-navy-600 to-navy-800 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 group-hover:scale-110 transition-transform">
                          {appointment.lawyerId?.fullName?.charAt(0).toUpperCase() || 'L'}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-navy-900 mb-1">
                            {appointment.lawyerId?.fullName || 'Lawyer'}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                            <MessageSquare className="w-4 h-4" />
                            <span>{appointment.consultationType}</span>
                          </div>
                          <p className="text-sm text-gray-700 line-clamp-1">
                            <span className="font-medium">Reason:</span> {appointment.reason}
                          </p>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {getStatusBadge(appointment.status)}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Date</p>
                          <p className="font-semibold text-gray-900">
                            {new Date(appointment.appointmentDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Clock className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Time</p>
                          <p className="font-semibold text-gray-900">
                            {appointment.timeSlot.start} - {appointment.timeSlot.end}
                          </p>
                        </div>
                      </div>

                      {appointment.fee && (
                        <div className="flex items-center gap-2 text-sm ml-auto">
                          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-green-600 font-bold text-xs">₹</span>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fee</p>
                            <p className="font-semibold text-gray-900">₹{appointment.fee}</p>
                          </div>
                        </div>
                      )}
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
