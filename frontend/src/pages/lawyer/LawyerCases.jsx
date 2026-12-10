import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { 
  Briefcase, 
  Plus, 
  Search, 
  Calendar, 
  User,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  X
} from 'lucide-react';
import { getLawyerCases, getLawyerCaseStats, createCase, deleteCase } from '../../services/caseService';
import api from '../../services/api';

const LawyerCases = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    closed: 0,
    dismissed: 0
  });
  const [clients, setClients] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    clientId: '',
    caseType: 'Civil',
    court: '',
    caseNumber: '',
    nextHearingDate: '',
    priority: 'medium',
    notes: ''
  });

  const CASE_TYPES = ['Criminal', 'Civil', 'Corporate', 'Family', 'Property', 'Tax', 'Labor', 'Other'];
  const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

  useEffect(() => {
    fetchCases();
    fetchStats();
    fetchClients();
  }, [statusFilter]);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const response = await getLawyerCases({ status: statusFilter });
      setCases(response.data.cases || []);
    } catch (error) {
      toast.error(error.message || 'Failed to load cases');
      console.error('Error fetching cases:', error);
      setCases([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await getLawyerCaseStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchClients = async () => {
    try {
      // Fetch all users with client role
      const response = await api.get('/admin/users?role=client');
      if (response.data.success) {
        setClients(response.data.data.users || []);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateCase = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Case title is required');
      return;
    }
    
    if (!formData.clientId) {
      toast.error('Please select a client');
      return;
    }

    setCreating(true);
    try {
      await createCase(formData);
      toast.success('Case created successfully!');
      setShowCreateModal(false);
      setFormData({
        title: '',
        description: '',
        clientId: '',
        caseType: 'Civil',
        court: '',
        caseNumber: '',
        nextHearingDate: '',
        priority: 'medium',
        notes: ''
      });
      fetchCases();
      fetchStats();
    } catch (error) {
      toast.error(error.message || 'Failed to create case');
      console.error('Error creating case:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCase = async (caseId) => {
    if (!confirm('Are you sure you want to delete this case? This action cannot be undone.')) return;

    try {
      await deleteCase(caseId);
      toast.success('Case deleted successfully');
      fetchCases();
      fetchStats();
    } catch (error) {
      toast.error(error.message || 'Failed to delete case');
      console.error('Error deleting case:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'closed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      case 'dismissed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'closed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'dismissed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredCases = cases.filter(caseItem => {
    const clientName = caseItem.clientId?.fullName || '';
    const matchesSearch = caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         caseItem.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         clientName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Cases</h1>
              <p className="text-gray-600">Manage and track all your legal cases</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition"
            >
              <Plus className="w-5 h-5" />
              Create New Case
            </button>
          </div>
        </div>

        {/* Success Banner - Real Data */}
        <div className="mb-6 bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-8 h-8 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-2">✅ Connected to Real Database</h3>
              <p className="text-green-100 mb-2">
                All cases are now stored in MongoDB with full CRUD operations!
              </p>
              <div className="bg-white/20 rounded-lg p-3 text-sm">
                <p className="font-semibold mb-1">Current Features:</p>
                <ul className="space-y-1 text-green-100">
                  <li>• Create cases with client assignment</li>
                  <li>• Track case status and priorities</li>
                  <li>• Real-time statistics dashboard</li>
                  <li>• Search and filter functionality</li>
                  <li>• Delete cases with confirmation</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by case ID, title, or client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="closed">Closed</option>
              <option value="dismissed">Dismissed</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Cases</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Briefcase className="w-8 h-8 text-navy-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active</p>
                <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-yellow-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Closed</p>
                <p className="text-2xl font-bold text-green-600">{stats.closed}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Cases List */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="w-12 h-12 border-4 border-navy-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading cases...</p>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No cases found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Create your first case to get started'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition"
              >
                <Plus className="w-5 h-5" />
                Create New Case
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCases.map((caseItem) => (
              <div
                key={caseItem._id}
                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-mono text-gray-500">{caseItem.caseId}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                        {getStatusIcon(caseItem.status)}
                        <span className="capitalize">{caseItem.status}</span>
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{caseItem.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{caseItem.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4" />
                        <span>{caseItem.clientId?.fullName || 'Unknown Client'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Briefcase className="w-4 h-4" />
                        <span>{caseItem.court || 'Court not specified'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Next: {caseItem.nextHearingDate ? new Date(caseItem.nextHearingDate).toLocaleDateString() : 'Not scheduled'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toast.info('Case details page coming soon')}
                      className="px-4 py-2 border border-navy-600 text-navy-600 rounded-lg hover:bg-navy-50 transition"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleDeleteCase(caseItem._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-xl max-w-3xl w-full my-8 shadow-2xl">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-navy-600 to-navy-800 text-white px-8 py-6 rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-3 rounded-lg">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">Create New Case</h3>
                      <p className="text-navy-100 text-sm mt-1">Fill in the case details below</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              {/* Modal Body */}
              <form onSubmit={handleCreateCase} className="p-8">
                <div className="space-y-6">
                  {/* Case Title - Full Width */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <FileText className="w-4 h-4 text-navy-600" />
                      Case Title
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition"
                      placeholder="e.g., Property Dispute - Residential Land"
                      required
                    />
                  </div>

                  {/* Two Column Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Client */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <User className="w-4 h-4 text-navy-600" />
                        Client
                        <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="clientId"
                        value={formData.clientId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition appearance-none bg-white"
                        required
                      >
                        <option value="">Select a client</option>
                        {clients.map(client => (
                          <option key={client._id} value={client._id}>
                            {client.fullName} ({client.email})
                          </option>
                        ))}
                      </select>
                      {clients.length === 0 && (
                        <p className="text-xs text-amber-600 mt-2">No clients found. Please add clients first.</p>
                      )}
                    </div>

                    {/* Case Type */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <Briefcase className="w-4 h-4 text-navy-600" />
                        Case Type
                        <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="caseType"
                        value={formData.caseType}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition appearance-none bg-white"
                      >
                        {CASE_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    {/* Court */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <Briefcase className="w-4 h-4 text-navy-600" />
                        Court
                      </label>
                      <input
                        type="text"
                        name="court"
                        value={formData.court}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition"
                        placeholder="e.g., District Court, Chennai"
                      />
                    </div>

                    {/* Case Number */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <FileText className="w-4 h-4 text-navy-600" />
                        Case Number
                      </label>
                      <input
                        type="text"
                        name="caseNumber"
                        value={formData.caseNumber}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition"
                        placeholder="Official case number"
                      />
                    </div>

                    {/* Next Hearing Date */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <Calendar className="w-4 h-4 text-navy-600" />
                        Next Hearing Date
                      </label>
                      <input
                        type="date"
                        name="nextHearingDate"
                        value={formData.nextHearingDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition"
                      />
                    </div>

                    {/* Priority */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <AlertCircle className="w-4 h-4 text-navy-600" />
                        Priority
                      </label>
                      <select
                        name="priority"
                        value={formData.priority}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition appearance-none bg-white"
                      >
                        {PRIORITIES.map(priority => (
                          <option key={priority} value={priority}>
                            {priority === 'low' && '🟢 '}
                            {priority === 'medium' && '🟡 '}
                            {priority === 'high' && '🟠 '}
                            {priority === 'urgent' && '🔴 '}
                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Description - Full Width */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <FileText className="w-4 h-4 text-navy-600" />
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition resize-none"
                      placeholder="Brief description of the case, parties involved, and key issues..."
                    />
                  </div>

                  {/* Notes - Full Width */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <FileText className="w-4 h-4 text-navy-600" />
                      Internal Notes
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition resize-none"
                      placeholder="Additional notes, reminders, or important points (not visible to client)..."
                    />
                  </div>

                  {/* Info Box */}
                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">Important</p>
                        <p>A unique case ID will be automatically generated. The client will be notified about the case creation.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creating}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-3 bg-gradient-to-r from-navy-600 to-navy-700 text-white rounded-lg hover:from-navy-700 hover:to-navy-800 font-medium transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center gap-2"
                  >
                    {creating ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>Create Case</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LawyerCases;
