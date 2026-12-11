import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Briefcase, Mail, Phone, MapPin, CheckCircle, XCircle, Eye, Loader2, ArrowRight, Clock, X, Award, FileText, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const panelClass = 'bg-[#0e0e18]/90 border border-purple-500/20 rounded-2xl backdrop-blur-sm';
const inputClass =
  'w-full px-4 py-2.5 bg-[#12121c] border border-purple-500/25 rounded-xl text-sm text-slate-200 placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-400/60';

function AdminLawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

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

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchLawyers();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const openLawyerDetails = async (lawyerId) => {
    try {
      setDetailLoading(true);
      const response = await api.get(`/admin/lawyers/${lawyerId}`);
      setSelectedLawyer(response.data.lawyer);
    } catch (error) {
      toast.error('Failed to load lawyer details');
      console.error('Error fetching lawyer details:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeLawyerDetails = () => setSelectedLawyer(null);

  const getVerificationColor = (status) => {
    switch (status) {
      case 'verified':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
      case 'pending':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
      case 'rejected':
        return 'bg-red-500/10 text-red-400 border border-red-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/30';
    }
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

  const statCards = [
    { label: 'Total Lawyers', value: stats.total, icon: Briefcase, chip: 'bg-violet-500/10 border-violet-500/30', accent: 'text-violet-400' },
    { label: 'Verified', value: stats.verified, icon: CheckCircle, chip: 'bg-emerald-500/10 border-emerald-500/30', accent: 'text-emerald-400' },
    { label: 'Pending', value: stats.pending, icon: Clock, chip: 'bg-amber-500/10 border-amber-500/30', accent: 'text-amber-400' },
    { label: 'Rejected', value: stats.rejected, icon: XCircle, chip: 'bg-red-500/10 border-red-500/30', accent: 'text-red-400' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#150a2e] via-[#0e0e18] to-[#0b0b13] border border-purple-500/25 px-6 py-6 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="relative">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Lawyer Management</h1>
          <p className="text-slate-400 text-sm mt-1">Manage all registered lawyers</p>
        </div>
        <Link
          to="/admin/lawyers/verify"
          className="relative inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-purple-600/30 self-start sm:self-auto"
        >
          <CheckCircle className="w-4 h-4" />
          Verify Lawyers
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, chip, accent }) => (
          <div key={label} className={`${panelClass} p-5`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${chip}`}>
                <Icon className={`w-5 h-5 ${accent}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className={`${panelClass} p-4`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, email, or bar number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${inputClass} pl-10 pr-10 appearance-none cursor-pointer`}
            >
              <option value="all">All Status</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 pointer-events-none" />
            <select
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              className={`${inputClass} pl-10 pr-10 appearance-none cursor-pointer`}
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredLawyers.map((lawyer) => (
          <div key={lawyer._id} className={`${panelClass} p-6 hover:border-purple-400/40 transition-all`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-shrink-0 h-14 w-14 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                <span className="text-xl font-bold text-purple-300">
                  {lawyer.fullName?.charAt(0)}
                </span>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getVerificationColor(lawyer.verificationStatus)}`}>
                {lawyer.verificationStatus?.charAt(0).toUpperCase() + lawyer.verificationStatus?.slice(1)}
              </span>
            </div>

            <h3 className="text-lg font-bold text-white mb-1">{lawyer.fullName}</h3>
            <p className="text-sm text-slate-500 mb-4">Bar Council: {lawyer.barCouncilNumber}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-slate-400">
                <Briefcase className="w-4 h-4 mr-2 text-slate-600 flex-shrink-0" />
                <span className="truncate">{lawyer.specialization?.join(', ')}</span>
              </div>
              <div className="flex items-center text-sm text-slate-400">
                <Mail className="w-4 h-4 mr-2 text-slate-600 flex-shrink-0" />
                <span className="truncate">{lawyer.email}</span>
              </div>
              <div className="flex items-center text-sm text-slate-400">
                <Phone className="w-4 h-4 mr-2 text-slate-600 flex-shrink-0" />
                <span>{lawyer.phone}</span>
              </div>
              <div className="flex items-center text-sm text-slate-400">
                <MapPin className="w-4 h-4 mr-2 text-slate-600 flex-shrink-0" />
                <span className="truncate">{lawyer.city}, {lawyer.state}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-purple-500/15">
              <button
                onClick={() => openLawyerDetails(lawyer._id)}
                disabled={detailLoading}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 rounded-xl transition text-sm font-semibold disabled:opacity-50"
              >
                {detailLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredLawyers.length === 0 && (
        <div className={`${panelClass} p-12 text-center`}>
          <Briefcase className="w-14 h-14 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Lawyers Found</h3>
          <p className="text-slate-500 text-sm">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Lawyer Details Modal */}
      {selectedLawyer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#12121c] border border-purple-500/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-purple-900/40">
            {/* Modal Header */}
            <div className="sticky top-0 bg-[#12121c]/95 backdrop-blur border-b border-purple-500/15 px-6 py-5 flex items-start justify-between z-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-bold text-purple-300">
                    {selectedLawyer.userId?.fullName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedLawyer.userId?.fullName}</h3>
                  <p className="text-sm text-slate-500">Bar Council: {selectedLawyer.barCouncilNumber || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getVerificationColor(selectedLawyer.verificationStatus)}`}>
                  {selectedLawyer.verificationStatus?.charAt(0).toUpperCase() + selectedLawyer.verificationStatus?.slice(1)}
                </span>
                <button
                  onClick={closeLawyerDetails}
                  className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Contact Info */}
              <div>
                <h4 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Contact Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Mail className="w-4 h-4 text-slate-600 flex-shrink-0" />
                    {selectedLawyer.userId?.email || 'N/A'}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Phone className="w-4 h-4 text-slate-600 flex-shrink-0" />
                    {selectedLawyer.userId?.phone || 'N/A'}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300 sm:col-span-2">
                    <MapPin className="w-4 h-4 text-slate-600 flex-shrink-0" />
                    {[
                      selectedLawyer.officeAddress?.street,
                      selectedLawyer.officeAddress?.city,
                      selectedLawyer.officeAddress?.state,
                      selectedLawyer.officeAddress?.zipCode
                    ].filter(Boolean).join(', ') || 'Not provided'}
                  </div>
                </div>
              </div>

              {/* Professional Info */}
              <div>
                <h4 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Professional Details</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Experience', value: selectedLawyer.experience ? `${selectedLawyer.experience} years` : 'N/A' },
                    { label: 'Consultation Fee', value: selectedLawyer.consultationFee ? `₹${selectedLawyer.consultationFee}` : 'N/A' },
                    { label: 'Languages', value: selectedLawyer.languages?.join(', ') || 'N/A' },
                    { label: 'Profile Complete', value: selectedLawyer.isProfileComplete ? 'Yes' : 'No', valueClass: selectedLawyer.isProfileComplete ? 'text-emerald-400' : 'text-red-400' }
                  ].map((item) => (
                    <div key={item.label} className="bg-white/[0.03] border border-purple-500/10 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                      <p className={`text-sm font-semibold text-slate-200 ${item.valueClass || ''}`}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specializations */}
              {selectedLawyer.specialization?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Specializations</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedLawyer.specialization.map((spec, index) => (
                      <span key={index} className="px-3 py-1 bg-purple-500/10 text-purple-300 border border-purple-500/25 text-xs font-medium rounded-full">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Consultation Modes */}
              {selectedLawyer.consultationModes?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Consultation Modes</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedLawyer.consultationModes.map((mode, index) => (
                      <span key={index} className="px-3 py-1 bg-violet-500/10 text-violet-300 border border-violet-500/25 text-xs font-medium rounded-full">
                        {mode}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {selectedLawyer.education?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Education</h4>
                  <div className="space-y-2">
                    {selectedLawyer.education.map((edu, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm bg-white/[0.03] border border-purple-500/10 rounded-xl p-3">
                        <Award className="w-4 h-4 text-slate-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-medium text-slate-200">{edu.degree}</span>
                          <span className="text-slate-400"> - {edu.institution}</span>
                          {edu.year && <span className="text-slate-500"> ({edu.year})</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verification Documents */}
              {selectedLawyer.verificationDocuments?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Verification Documents</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedLawyer.verificationDocuments.map((doc, index) => (
                      <a
                        key={index}
                        href={doc.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 bg-white/[0.03] border border-purple-500/15 rounded-xl hover:bg-white/[0.06] hover:border-purple-400/40 transition-colors"
                      >
                        <div className="flex items-center min-w-0">
                          <FileText className="w-4 h-4 text-purple-400 mr-3 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-200 truncate">{doc.documentType}</p>
                            {doc.uploadedAt && (
                              <p className="text-xs text-slate-500">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
                            )}
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-slate-500 flex-shrink-0 ml-2" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Verification Notes */}
              {selectedLawyer.verificationNotes && (
                <div className="bg-white/[0.03] border border-purple-500/15 rounded-xl p-4">
                  <p className="text-sm font-semibold text-slate-400 mb-1">Verification Notes</p>
                  <p className="text-sm text-slate-300">{selectedLawyer.verificationNotes}</p>
                  {selectedLawyer.verifiedAt && (
                    <p className="text-xs text-slate-500 mt-2">Verified on {new Date(selectedLawyer.verifiedAt).toLocaleString()}</p>
                  )}
                </div>
              )}

              <p className="text-xs text-slate-600 pt-2 border-t border-purple-500/10">
                Member since {new Date(selectedLawyer.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminLawyers;
