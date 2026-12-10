import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Briefcase, Mail, Phone, MapPin, CheckCircle, XCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

function AdminLawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [specializationFilter, setSpecializationFilter] = useState('all');

  useEffect(() => {
    fetchLawyers();
  }, []);

  const fetchLawyers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/lawyers');
      setLawyers(response.data.lawyers || []);
    } catch (error) {
      toast.error('Failed to load lawyers');
      console.error('Error fetching lawyers:', error);
      setLawyers([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (lawyerId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      // await api.patch(`/admin/lawyers/${lawyerId}/status`, { status: newStatus });
      toast.success(`Lawyer ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
      fetchLawyers();
    } catch (error) {
      toast.error('Failed to update lawyer status');
    }
  };

  const getVerificationColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      verified: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredLawyers = lawyers.filter(lawyer => {
    const matchesSearch = lawyer.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lawyer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lawyer.barCouncilNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lawyer.verificationStatus === statusFilter;
    const matchesSpecialization = specializationFilter === 'all' || 
                                  lawyer.specialization?.some(s => s.toLowerCase() === specializationFilter.toLowerCase());
    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  const stats = {
    total: lawyers.length,
    verified: lawyers.filter(l => l.verificationStatus === 'verified').length,
    pending: lawyers.filter(l => l.verificationStatus === 'pending').length,
    rejected: lawyers.filter(l => l.verificationStatus === 'rejected').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Lawyer Management</h1>
          <p className="text-gray-600">Manage all registered lawyers</p>
        </div>
        <Link
          to="/admin/lawyers/verify"
          className="flex items-center gap-2 px-4 py-2 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition-colors"
        >
          <CheckCircle className="w-5 h-5" />
          Verify Lawyers
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Lawyers</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-full">
              <Briefcase className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Verified</p>
              <p className="text-3xl font-bold text-green-600">{stats.verified}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-full">
              <XCircle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Rejected</p>
              <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-full">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, or bar number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Status</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Specializations</option>
              <option value="criminal law">Criminal Law</option>
              <option value="family law">Family Law</option>
              <option value="corporate law">Corporate Law</option>
              <option value="property law">Property Law</option>
              <option value="civil law">Civil Law</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lawyers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLawyers.map((lawyer) => (
          <div key={lawyer._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-shrink-0 h-16 w-16 bg-navy-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-navy-600">
                  {lawyer.fullName?.charAt(0)}
                </span>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getVerificationColor(lawyer.verificationStatus)}`}>
                {lawyer.verificationStatus?.charAt(0).toUpperCase() + lawyer.verificationStatus?.slice(1)}
              </span>
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-1">{lawyer.fullName}</h3>
            <p className="text-sm text-gray-600 mb-4">Bar Council: {lawyer.barCouncilNumber}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Briefcase className="w-4 h-4 mr-2 text-gray-400" />
                <span className="truncate">{lawyer.specialization?.join(', ')}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2 text-gray-400" />
                <span className="truncate">{lawyer.email}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-2 text-gray-400" />
                <span>{lawyer.phone}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                <span className="truncate">{lawyer.city}, {lawyer.state}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
              <button
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition text-sm font-medium"
              >
                <Eye className="w-4 h-4" />
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredLawyers.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Lawyers Found</h3>
          <p className="text-gray-600">Try adjusting your search or filter criteria</p>
        </div>
      )}
    </div>
  );
}

export default AdminLawyers;
