import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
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
  X,
  Scale,
  Loader2,
  ChevronDown,
  Gavel
} from 'lucide-react';
import { getLawyerCases, getLawyerCaseStats, getCaseById, createCase, deleteCase } from '../../services/caseService';
import { getAppointments } from '../../services/appointmentService';

const SectionLabel = ({ icon: Icon, children, required }) => (
  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
    {Icon && <Icon className="w-4 h-4 text-navy-700" />}
    {children}
    {required && <span className="text-red-500">*</span>}
  </label>
);

const LawyerCases = () => {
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
  const [selectedCase, setSelectedCase] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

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

  const priorityMeta = {
    low: { dot: 'bg-emerald-500', label: 'Low' },
    medium: { dot: 'bg-amber-500', label: 'Medium' },
    high: { dot: 'bg-orange-500', label: 'High' },
    urgent: { dot: 'bg-red-500', label: 'Urgent' }
  };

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
      // Lawyers can only see clients from their own appointments
      const response = await getAppointments({ limit: 100 });
      const appointmentsList = response.data?.appointments || [];
      const uniqueClients = new Map();
      appointmentsList.forEach(appointment => {
        const client = appointment.clientId;
        if (client && client._id) {
          uniqueClients.set(client._id, client);
        }
      });
      setClients(Array.from(uniqueClients.values()));
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchCases();
      fetchStats();
      fetchClients();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [statusFilter]);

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

  const handleViewDetails = async (caseId) => {
    setDetailsLoading(true);
    try {
      const response = await getCaseById(caseId);
      setSelectedCase(response.data.case);
    } catch (error) {
      toast.error(error.message || 'Failed to load case details');
      console.error('Error fetching case details:', error);
    } finally {
      setDetailsLoading(false);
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
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-amber-600" />;
      case 'dismissed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-slate-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'closed':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'dismissed':
        return 'bg-red-50 text-red-700 border border-red-200';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200';
    }
  };

  const filteredCases = cases.filter(caseItem => {
    const clientName = caseItem.clientId?.fullName || '';
    const matchesSearch = caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         caseItem.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         clientName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const statCards = [
    { label: 'Total Cases', value: stats.total, icon: Briefcase, chip: 'bg-navy-50 text-navy-700' },
    { label: 'Active', value: stats.active, icon: Clock, chip: 'bg-blue-50 text-blue-600' },
    { label: 'Pending', value: stats.pending, icon: AlertCircle, chip: 'bg-amber-50 text-amber-600' },
    { label: 'Closed', value: stats.closed, icon: CheckCircle, chip: 'bg-emerald-50 text-emerald-600' }
  ];

  const fieldClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  const modalFieldClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/60 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white px-6 py-6 sm:px-10 sm:py-8 mb-8 shadow-xl shadow-navy-900/20">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">My Cases</h1>
                <p className="text-navy-100/80 text-sm mt-1">Manage and track all your legal cases</p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-gold-500/25 hover:shadow-lg self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Create New Case
            </button>
          </div>
        </div>

        {/* Success Banner - Real Data */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 p-5 sm:p-6 text-white shadow-lg shadow-emerald-500/20">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-8 h-8 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-1">Connected to Real Database</h3>
              <p className="text-emerald-100 text-sm mb-3">
                All cases are now stored in MongoDB with full CRUD operations!
              </p>
              <div className="bg-white/15 rounded-xl p-3 text-sm">
                <p className="font-semibold mb-1">Current Features:</p>
                <ul className="space-y-1 text-emerald-50 text-xs sm:text-sm">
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
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by case ID, title, or client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${fieldClass} pl-11`}
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${fieldClass} cursor-pointer`}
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
          {statCards.map(({ label, value, icon: Icon, chip }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${chip}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-slate-500 mb-0.5">{label}</p>
              <p className="text-2xl font-bold text-navy-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Cases List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-16 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-3" />
            <p className="text-slate-500">Loading cases...</p>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No cases found</h3>
            <p className="text-slate-500 mb-6">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first case to get started'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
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
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 hover:shadow-md hover:border-navy-200 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                        {caseItem.caseId}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(caseItem.status)}`}>
                        {getStatusIcon(caseItem.status)}
                        <span className="capitalize">{caseItem.status}</span>
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy-900 mb-1.5">{caseItem.title}</h3>
                    <p className="text-sm text-slate-500 mb-3 line-clamp-2">{caseItem.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-slate-500">
                        <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{caseItem.clientId?.fullName || 'Unknown Client'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <Briefcase className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{caseItem.court || 'Court not specified'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span>Next: {caseItem.nextHearingDate ? new Date(caseItem.nextHearingDate).toLocaleDateString() : 'Not scheduled'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleViewDetails(caseItem._id)}
                      disabled={detailsLoading}
                      className="px-4 py-2 border border-navy-700 text-navy-700 rounded-xl hover:bg-navy-50 transition text-sm font-semibold disabled:opacity-50"
                    >
                      {detailsLoading ? 'Loading...' : 'View Details'}
                    </button>
                    <button
                      onClick={() => handleDeleteCase(caseItem._id)}
                      className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition"
                      title="Delete case"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Case Details Modal */}
        {selectedCase && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-navy-800 to-navy-900 text-white px-6 py-5 rounded-t-2xl flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="bg-gold-500 p-2.5 rounded-xl flex-shrink-0">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold truncate">{selectedCase.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(selectedCase.status)}`}>
                        <span className="capitalize">{selectedCase.status}</span>
                      </span>
                    </div>
                    <p className="text-navy-200 text-xs mt-0.5 font-mono">{selectedCase.caseId}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCase(null)}
                  className="p-2 hover:bg-white/10 rounded-lg transition flex-shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-1">
                {/* Overview */}
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Overview</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Type</p>
                      <p className="text-sm font-semibold text-navy-900">{selectedCase.caseType || '—'}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Priority</p>
                      <p className="text-sm font-semibold text-navy-900 capitalize flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${priorityMeta[selectedCase.priority]?.dot || 'bg-slate-400'}`} />
                        {selectedCase.priority || '—'}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Filing Date</p>
                      <p className="text-sm font-semibold text-navy-900">
                        {selectedCase.filingDate ? new Date(selectedCase.filingDate).toLocaleDateString() : '—'}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Next Hearing</p>
                      <p className="text-sm font-semibold text-navy-900">
                        {selectedCase.nextHearingDate ? new Date(selectedCase.nextHearingDate).toLocaleDateString() : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Parties & Court */}
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Parties & Court</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-4">
                      <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-navy-700" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 mb-0.5">Client</p>
                        <p className="text-sm font-semibold text-navy-900 truncate">{selectedCase.clientId?.fullName || '—'}</p>
                        <p className="text-xs text-slate-500 truncate">{selectedCase.clientId?.email || ''}</p>
                      </div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                      <div>
                        <p className="text-xs text-slate-500">Court</p>
                        <p className="text-sm font-semibold text-navy-900">{selectedCase.court || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Case Number</p>
                        <p className="text-sm font-semibold text-navy-900">{selectedCase.caseNumber || '—'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description & Notes */}
                {(selectedCase.description || selectedCase.notes) && (
                  <>
                    <div className="border-t border-slate-100" />
                    <div className="space-y-4">
                      {selectedCase.description && (
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</p>
                          <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-4">{selectedCase.description}</p>
                        </div>
                      )}
                      {selectedCase.notes && (
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Internal Notes</p>
                          <p className="text-sm text-slate-600 leading-relaxed bg-amber-50 border border-amber-100 rounded-xl p-4">{selectedCase.notes}</p>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Timeline */}
                {selectedCase.timeline?.length > 0 && (
                  <>
                    <div className="border-t border-slate-100" />
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Case Timeline</p>
                      <div className="space-y-3">
                        {[...selectedCase.timeline].reverse().map((entry, index) => (
                          <div key={index} className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0">
                                <Clock className="w-4 h-4 text-navy-700" />
                              </div>
                              {index < selectedCase.timeline.length - 1 && (
                                <div className="w-px flex-1 bg-slate-200 mt-1" />
                              )}
                            </div>
                            <div className="pb-4">
                              <p className="text-sm font-semibold text-navy-900">{entry.title}</p>
                              {entry.description && (
                                <p className="text-xs text-slate-500 mt-0.5">{entry.description}</p>
                              )}
                              <p className="text-xs text-slate-400 mt-1">
                                {entry.date ? new Date(entry.date).toLocaleString() : ''}
                                {entry.addedBy?.fullName ? ` · ${entry.addedBy.fullName}` : ''}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Documents */}
                {selectedCase.documents?.length > 0 && (
                  <>
                    <div className="border-t border-slate-100" />
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Documents</p>
                      <div className="space-y-2">
                        {selectedCase.documents.map((doc, index) => (
                          <a
                            key={index}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 transition"
                          >
                            <FileText className="w-5 h-5 text-navy-700 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-navy-900 truncate">{doc.name}</p>
                              <p className="text-xs text-slate-500 capitalize">{doc.category || 'general'}</p>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl flex-shrink-0">
                <button
                  onClick={() => setSelectedCase(null)}
                  className="px-5 py-2.5 bg-navy-800 hover:bg-navy-900 text-white font-semibold rounded-xl transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-navy-800 to-navy-900 text-white px-6 py-5 rounded-t-2xl flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-gold-500 p-2.5 rounded-xl">
                    <Gavel className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Create New Case</h3>
                    <p className="text-navy-200 text-xs mt-0.5">Fill in the case details below</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleCreateCase} className="flex flex-col flex-1 min-h-0">
                <div className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-1">
                  {/* Section: Basics */}
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Case Information</p>
                    <div className="space-y-4">
                      <div>
                        <SectionLabel icon={FileText} required>Case Title</SectionLabel>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          className={modalFieldClass}
                          placeholder="e.g., Property Dispute - Residential Land"
                          required
                        />
                      </div>

                      <div>
                        <SectionLabel icon={FileText}>Description</SectionLabel>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          rows="3"
                          className={`${modalFieldClass} resize-none`}
                          placeholder="Brief description of the case, parties involved, and key issues..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100" />

                  {/* Section: Parties & Classification */}
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Parties & Classification</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <SectionLabel icon={User} required>Client</SectionLabel>
                        <div className="relative">
                          <select
                            name="clientId"
                            value={formData.clientId}
                            onChange={handleInputChange}
                            className={`${modalFieldClass} appearance-none cursor-pointer pr-10 ${!formData.clientId ? 'text-slate-400' : ''}`}
                            required
                          >
                            <option value="">Select a client</option>
                            {clients.map(client => (
                              <option key={client._id} value={client._id}>
                                {client.fullName} ({client.email})
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                        {clients.length === 0 && (
                          <p className="text-xs text-amber-600 mt-2 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5" />
                            No clients found — clients appear here once they book an appointment with you.
                          </p>
                        )}
                      </div>

                      <div>
                        <SectionLabel icon={Briefcase} required>Case Type</SectionLabel>
                        <div className="relative">
                          <select
                            name="caseType"
                            value={formData.caseType}
                            onChange={handleInputChange}
                            className={`${modalFieldClass} appearance-none cursor-pointer pr-10`}
                          >
                            {CASE_TYPES.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <SectionLabel icon={Briefcase}>Court</SectionLabel>
                        <input
                          type="text"
                          name="court"
                          value={formData.court}
                          onChange={handleInputChange}
                          className={modalFieldClass}
                          placeholder="e.g., District Court, Chennai"
                        />
                      </div>

                      <div>
                        <SectionLabel icon={FileText}>Case Number</SectionLabel>
                        <input
                          type="text"
                          name="caseNumber"
                          value={formData.caseNumber}
                          onChange={handleInputChange}
                          className={modalFieldClass}
                          placeholder="Official case number"
                        />
                      </div>

                      <div>
                        <SectionLabel icon={Calendar}>Next Hearing Date</SectionLabel>
                        <input
                          type="date"
                          name="nextHearingDate"
                          value={formData.nextHearingDate}
                          onChange={handleInputChange}
                          className={modalFieldClass}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100" />

                  {/* Section: Priority & Notes */}
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Priority & Notes</p>
                    <div className="space-y-4">
                      <div>
                        <SectionLabel icon={AlertCircle} required>Priority</SectionLabel>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {PRIORITIES.map(priority => {
                            const meta = priorityMeta[priority];
                            const selected = formData.priority === priority;
                            return (
                              <button
                                key={priority}
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, priority }))}
                                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                                  selected
                                    ? 'border-navy-700 bg-navy-50 text-navy-900'
                                    : 'border-slate-200 text-slate-500 hover:border-slate-300 bg-slate-50/50'
                                }`}
                              >
                                <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                                {meta.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <SectionLabel icon={FileText}>Internal Notes</SectionLabel>
                        <textarea
                          name="notes"
                          value={formData.notes}
                          onChange={handleInputChange}
                          rows="3"
                          className={`${modalFieldClass} resize-none`}
                          placeholder="Additional notes, reminders, or important points (not visible to client)..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Info Box */}
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <p className="font-semibold mb-0.5">Important</p>
                      <p>A unique case ID will be automatically generated. The client will be notified about the case creation.</p>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creating}
                    className="px-5 py-2.5 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-semibold rounded-xl transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-800 hover:bg-navy-900 text-white font-semibold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-navy-900/20"
                  >
                    {creating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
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
