import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Briefcase, 
  Calendar, 
  FileText,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  Shield,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLawyers: 0,
    verifiedLawyers: 0,
    pendingVerifications: 0,
    totalAppointments: 0,
    completedAppointments: 0,
    totalArticles: 0,
    publishedArticles: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel with proper error handling
      const [usersRes, lawyersRes, appointmentsRes] = await Promise.all([
        api.get('/admin/users/stats').catch(err => {
          console.log('Users stats error:', err.message);
          return { data: { total: 0 } };
        }),
        api.get('/admin/lawyers').catch(err => {
          console.log('Lawyers error:', err.message);
          return { data: { lawyers: [] } };
        }),
        api.get('/admin/appointments/stats').catch(err => {
          console.log('Appointments stats error:', err.message);
          return { data: { total: 0, completed: 0 } };
        })
      ]);

      // Calculate lawyer stats
      const allLawyers = lawyersRes.data.lawyers || [];
      const verifiedLawyers = allLawyers.filter(l => l.verificationStatus === 'verified').length;
      const pendingLawyers = allLawyers.filter(l => l.verificationStatus === 'pending').length;

      setStats({
        totalUsers: usersRes.data.total || 0,
        totalLawyers: allLawyers.length,
        verifiedLawyers: verifiedLawyers,
        pendingVerifications: pendingLawyers,
        totalAppointments: appointmentsRes.data.total || 0,
        completedAppointments: appointmentsRes.data.completed || 0,
        totalArticles: 0,
        publishedArticles: 0
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Don't show error toast, just log it since we have fallbacks
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-navy-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">Welcome back, {user?.fullName}! Manage the LegalEase platform</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Users</p>
                <p className="text-3xl font-bold text-navy-600">{stats.totalUsers}</p>
              </div>
              <Users className="w-10 h-10 text-navy-600 opacity-20" />
            </div>
            <div className="flex items-center text-sm text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>All registered users</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Lawyers</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalLawyers}</p>
              </div>
              <Briefcase className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
            <div className="flex items-center text-sm text-blue-600">
              <Shield className="w-4 h-4 mr-1" />
              <span>Verified lawyers</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Verifications</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendingVerifications}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-600 opacity-20" />
            </div>
            <Link to="/admin/lawyers/verify" className="text-sm text-yellow-600 hover:text-yellow-800 font-medium">
              Review now →
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Appointments</p>
                <p className="text-3xl font-bold text-green-600">{stats.totalAppointments}</p>
              </div>
              <Calendar className="w-10 h-10 text-green-600 opacity-20" />
            </div>
            <div className="flex items-center text-sm text-green-600">
              <CheckCircle className="w-4 h-4 mr-1" />
              <span>{stats.completedAppointments} completed</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/admin/lawyers/verify"
              className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <Clock className="w-8 h-8 mb-3" />
              <h3 className="text-lg font-semibold mb-2">Verify Lawyers</h3>
              <p className="text-sm opacity-90">Review pending lawyer verification requests</p>
              {stats.pendingVerifications > 0 && (
                <div className="mt-3 bg-white text-yellow-600 px-3 py-1 rounded-full text-xs font-semibold inline-block">
                  {stats.pendingVerifications} pending
                </div>
              )}
            </Link>

            <Link
              to="/admin/users"
              className="bg-gradient-to-br from-navy-600 to-navy-800 text-white rounded-lg shadow-md p-6 hover:shadow-xl transition-all group"
            >
              <Users className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold mb-2">Manage Users</h3>
              <p className="text-sm opacity-90 mb-3">View and manage all users</p>
              <div className="flex items-center text-sm font-medium">
                <span>Go to Users</span>
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              to="/admin/articles"
              className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg shadow-md p-6 hover:shadow-xl transition-all group"
            >
              <FileText className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold mb-2">Manage Articles</h3>
              <p className="text-sm opacity-90 mb-3">Create and manage legal articles</p>
              <div className="flex items-center text-sm font-medium">
                <span>Go to Articles</span>
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>

        {/* System Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
            </div>
            <div className="p-6">
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Activity tracking coming soon</p>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">System Status</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Database</span>
                  </div>
                  <span className="text-sm text-green-600 font-medium">Operational</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">API Server</span>
                  </div>
                  <span className="text-sm text-green-600 font-medium">Operational</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Email Service</span>
                  </div>
                  <span className="text-sm text-green-600 font-medium">Operational</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">Cloud Storage</span>
                  </div>
                  <span className="text-sm text-green-600 font-medium">Operational</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Info */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <Shield className="w-6 h-6 text-blue-600 mr-3 mt-1" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Admin Responsibilities</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Review and verify lawyer profiles and credentials</li>
                <li>• Monitor platform activity and user interactions</li>
                <li>• Manage content and ensure compliance with legal standards</li>
                <li>• Handle user reports and disputes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
