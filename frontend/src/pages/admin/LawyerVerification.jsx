import { useState, useEffect } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  User,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Award,
  Loader2,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import {
  getPendingLawyers,
  verifyLawyer,
  rejectLawyer
} from '../../services/lawyerService';
import toast from 'react-hot-toast';

const panelClass = 'bg-[#0e0e18]/90 border border-purple-500/20 rounded-2xl backdrop-blur-sm';
const inputClass =
  'w-full px-4 py-2.5 bg-[#12121c] border border-purple-500/25 rounded-xl text-sm text-slate-200 placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-400/60';

const LawyerVerification = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending'); // pending, verified, rejected
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(''); // verify or reject
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchLawyers = async () => {
    try {
      setLoading(true);
      const response = await getPendingLawyers(activeTab);
      setLawyers(response.data.lawyers);
    } catch (error) {
      toast.error(error.message || 'Failed to load lawyers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchLawyers();
    }, 0);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const openModal = (lawyer, action) => {
    setSelectedLawyer(lawyer);
    setModalAction(action);
    setNotes('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedLawyer(null);
    setModalAction('');
    setNotes('');
  };

  const handleVerify = async () => {
    if (!selectedLawyer) return;

    setProcessing(true);
    try {
      await verifyLawyer(selectedLawyer._id, notes);
      toast.success('Lawyer verified successfully!');
      closeModal();
      fetchLawyers();
    } catch (error) {
      toast.error(error.message || 'Failed to verify lawyer');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedLawyer) return;

    if (!notes.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    try {
      await rejectLawyer(selectedLawyer._id, notes);
      toast.success('Lawyer verification rejected');
      closeModal();
      fetchLawyers();
    } catch (error) {
      toast.error(error.message || 'Failed to reject lawyer');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: {
        icon: Clock,
        text: 'Pending',
        className: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
      },
      verified: {
        icon: CheckCircle,
        text: 'Verified',
        className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
      },
      rejected: {
        icon: XCircle,
        text: 'Rejected',
        className: 'bg-red-500/10 text-red-400 border-red-500/30'
      }
    };

    const badge = badges[status];
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${badge.className}`}>
        <Icon className="w-4 h-4 mr-2" />
        {badge.text}
      </span>
    );
  };

  const tabs = [
    { id: 'pending', label: 'Pending', count: lawyers.filter(l => l.verificationStatus === 'pending').length },
    { id: 'verified', label: 'Verified', count: lawyers.filter(l => l.verificationStatus === 'verified').length },
    { id: 'rejected', label: 'Rejected', count: lawyers.filter(l => l.verificationStatus === 'rejected').length }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#150a2e] via-[#0e0e18] to-[#0b0b13] border border-purple-500/25 px-6 py-6 sm:px-8">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/40 flex-shrink-0">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Lawyer Verification</h1>
            <p className="text-slate-400 text-sm mt-1">Review and verify lawyer profiles</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={panelClass}>
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 px-6 text-center border-b-2 font-semibold text-sm transition ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-300 bg-purple-500/5'
                  : 'border-transparent text-slate-500 hover:text-slate-300 hover:border-purple-500/30'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === tab.id ? 'bg-purple-500/20 text-purple-300' : 'bg-white/5 text-slate-400'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-purple-500 mx-auto mb-4" />
            <p className="text-slate-400">Loading lawyers...</p>
          </div>
        </div>
      ) : lawyers.length === 0 ? (
        <div className={`${panelClass} p-12 text-center`}>
          <Briefcase className="w-14 h-14 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Lawyers Found</h3>
          <p className="text-slate-500 text-sm">
            {activeTab === 'pending' && 'No pending verification requests at this time'}
            {activeTab === 'verified' && 'No verified lawyers yet'}
            {activeTab === 'rejected' && 'No rejected applications'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {lawyers.map((lawyer) => (
            <div key={lawyer._id} className={`${panelClass} overflow-hidden`}>
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-start space-x-4">
                    <div className="w-14 h-14 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                      <User className="w-7 h-7 text-purple-300" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">
                        {lawyer.userId?.fullName}
                      </h3>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                        <div className="flex items-center">
                          <Mail className="w-4 h-4 mr-1.5 text-slate-600" />
                          {lawyer.userId?.email}
                        </div>
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-1.5 text-slate-600" />
                          {lawyer.userId?.phone}
                        </div>
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(lawyer.verificationStatus)}
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                  {[
                    { label: 'Bar Council Number', value: lawyer.barCouncilNumber || 'Not provided' },
                    { label: 'Experience', value: `${lawyer.experience} years` },
                    { label: 'Consultation Fee', value: `₹${lawyer.consultationFee}` },
                    {
                      label: 'Profile Completed',
                      value: lawyer.profileCompleted ? 'Yes' : 'No',
                      valueClass: lawyer.profileCompleted ? 'text-emerald-400' : 'text-red-400'
                    }
                  ].map((item) => (
                    <div key={item.label} className="bg-white/[0.03] border border-purple-500/10 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                      <p className={`text-sm font-semibold text-slate-200 ${item.valueClass || ''}`}>{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Specializations */}
                {lawyer.specialization && lawyer.specialization.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-slate-400 mb-2">Specializations</p>
                    <div className="flex flex-wrap gap-2">
                      {lawyer.specialization.map((spec, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-purple-500/10 text-purple-300 border border-purple-500/25 text-xs font-medium rounded-full"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Office Address */}
                {lawyer.officeAddress && lawyer.officeAddress.city && (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-slate-400 mb-1">Office Address</p>
                    <div className="flex items-start text-sm text-slate-300">
                      <MapPin className="w-4 h-4 mr-2 mt-0.5 text-slate-600" />
                      <div>
                        {lawyer.officeAddress.street && <span>{lawyer.officeAddress.street}, </span>}
                        {lawyer.officeAddress.city && <span>{lawyer.officeAddress.city}, </span>}
                        {lawyer.officeAddress.state && <span>{lawyer.officeAddress.state} </span>}
                        {lawyer.officeAddress.zipCode && <span>{lawyer.officeAddress.zipCode}</span>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Education */}
                {lawyer.education && lawyer.education.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-slate-400 mb-2">Education</p>
                    <div className="space-y-2">
                      {lawyer.education.map((edu, index) => (
                        <div key={index} className="flex items-start text-sm">
                          <Award className="w-4 h-4 text-slate-600 mr-2 mt-0.5" />
                          <div>
                            <span className="font-medium text-slate-200">{edu.degree}</span>
                            <span className="text-slate-400"> - {edu.institution}</span>
                            <span className="text-slate-500"> ({edu.year})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Documents */}
                {lawyer.verificationDocuments && lawyer.verificationDocuments.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-slate-400 mb-2">Verification Documents</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {lawyer.verificationDocuments.map((doc, index) => (
                        <a
                          key={index}
                          href={doc.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-3 bg-white/[0.03] border border-purple-500/15 rounded-xl hover:bg-white/[0.06] hover:border-purple-400/40 transition-colors"
                        >
                          <div className="flex items-center">
                            <FileText className="w-5 h-5 text-purple-400 mr-3" />
                            <div>
                              <p className="text-sm font-medium text-slate-200">{doc.documentType}</p>
                              <p className="text-xs text-slate-500">
                                {new Date(doc.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <ExternalLink className="w-4 h-4 text-slate-500" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Verification Notes (for verified/rejected) */}
                {lawyer.verificationNotes && (
                  <div className="mb-4 p-4 bg-white/[0.03] border border-purple-500/15 rounded-xl">
                    <p className="text-sm font-semibold text-slate-400 mb-1">Admin Notes</p>
                    <p className="text-sm text-slate-300">{lawyer.verificationNotes}</p>
                    {lawyer.verifiedAt && (
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(lawyer.verifiedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions (only for pending) */}
                {lawyer.verificationStatus === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t border-purple-500/15">
                    <button
                      onClick={() => openModal(lawyer, 'verify')}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-md shadow-emerald-600/20"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Approve
                    </button>
                    <button
                      onClick={() => openModal(lawyer, 'reject')}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-red-600/90 hover:bg-red-500 text-white font-semibold py-2.5 px-4 rounded-xl transition-all"
                    >
                      <XCircle className="w-5 h-5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && selectedLawyer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#12121c] border border-purple-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl shadow-purple-900/40">
            <div className="flex items-center gap-3 mb-5">
              <div className={`p-2.5 rounded-xl ${modalAction === 'verify' ? 'bg-emerald-500/15' : 'bg-red-500/15'}`}>
                {modalAction === 'verify'
                  ? <CheckCircle className="w-5 h-5 text-emerald-400" />
                  : <XCircle className="w-5 h-5 text-red-400" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {modalAction === 'verify' ? 'Verify Lawyer' : 'Reject Verification'}
                </h3>
                <p className="text-xs text-slate-500">{selectedLawyer.userId?.fullName}</p>
              </div>
            </div>

            <div className="mb-4 bg-white/[0.03] border border-purple-500/15 rounded-xl p-3">
              <p className="text-sm text-slate-300 mb-1">
                <strong>Bar Council:</strong> {selectedLawyer.barCouncilNumber}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {modalAction === 'verify' ? 'Notes (Optional)' : 'Rejection Reason *'}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className={`${inputClass} resize-none`}
                placeholder={
                  modalAction === 'verify'
                    ? 'Add any notes about this verification...'
                    : 'Please provide a reason for rejection...'
                }
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeModal}
                disabled={processing}
                className="flex-1 px-4 py-2.5 border border-purple-500/30 text-slate-300 hover:bg-white/5 font-semibold rounded-xl transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={modalAction === 'verify' ? handleVerify : handleReject}
                disabled={processing}
                className={`flex-1 inline-flex items-center justify-center gap-2 font-semibold py-2.5 px-4 rounded-xl transition-all ${
                  modalAction === 'verify'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-red-600 hover:bg-red-500 text-white'
                } disabled:opacity-50`}
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  modalAction === 'verify' ? 'Approve' : 'Reject'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LawyerVerification;
