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
  ExternalLink
} from 'lucide-react';
import { 
  getPendingLawyers, 
  verifyLawyer, 
  rejectLawyer 
} from '../../services/lawyerService';
import toast from 'react-hot-toast';

const LawyerVerification = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending'); // pending, verified, rejected
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(''); // verify or reject
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchLawyers();
  }, [activeTab]);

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
        className: 'bg-yellow-100 text-yellow-800 border-yellow-300'
      },
      verified: {
        icon: CheckCircle,
        text: 'Verified',
        className: 'bg-green-100 text-green-800 border-green-300'
      },
      rejected: {
        icon: XCircle,
        text: 'Rejected',
        className: 'bg-red-100 text-red-800 border-red-300'
      }
    };

    const badge = badges[status];
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${badge.className}`}>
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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Lawyer Verification</h1>
          <p className="text-gray-600">Review and verify lawyer profiles</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-navy-600 text-navy-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                      activeTab === tab.id ? 'bg-navy-100 text-navy-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-navy-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading lawyers...</p>
            </div>
          </div>
        ) : lawyers.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Lawyers Found</h3>
            <p className="text-gray-600">
              {activeTab === 'pending' && 'No pending verification requests at this time'}
              {activeTab === 'verified' && 'No verified lawyers yet'}
              {activeTab === 'rejected' && 'No rejected applications'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {lawyers.map((lawyer) => (
              <div key={lawyer._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <div className="bg-navy-100 p-3 rounded-full">
                        <User className="w-8 h-8 text-navy-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {lawyer.userId?.fullName}
                        </h3>
                        <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-1" />
                            {lawyer.userId?.email}
                          </div>
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-1" />
                            {lawyer.userId?.phone}
                          </div>
                        </div>
                      </div>
                    </div>
                    {getStatusBadge(lawyer.verificationStatus)}
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Bar Council Number</p>
                      <p className="font-semibold">{lawyer.barCouncilNumber || 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Experience</p>
                      <p className="font-semibold">{lawyer.experience} years</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Consultation Fee</p>
                      <p className="font-semibold">₹{lawyer.consultationFee}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Profile Completed</p>
                      <p className="font-semibold">
                        {lawyer.profileCompleted ? (
                          <span className="text-green-600">Yes</span>
                        ) : (
                          <span className="text-red-600">No</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Specializations */}
                  {lawyer.specialization && lawyer.specialization.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Specializations</p>
                      <div className="flex flex-wrap gap-2">
                        {lawyer.specialization.map((spec, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-navy-100 text-navy-800 text-sm rounded-full"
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
                      <p className="text-sm text-gray-600 mb-1">Office Address</p>
                      <div className="flex items-start text-sm text-gray-700">
                        <MapPin className="w-4 h-4 mr-2 mt-0.5" />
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
                      <p className="text-sm text-gray-600 mb-2">Education</p>
                      <div className="space-y-2">
                        {lawyer.education.map((edu, index) => (
                          <div key={index} className="flex items-start text-sm">
                            <Award className="w-4 h-4 text-gray-400 mr-2 mt-0.5" />
                            <div>
                              <span className="font-medium">{edu.degree}</span>
                              <span className="text-gray-600"> - {edu.institution}</span>
                              <span className="text-gray-500"> ({edu.year})</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Documents */}
                  {lawyer.verificationDocuments && lawyer.verificationDocuments.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Verification Documents</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {lawyer.verificationDocuments.map((doc, index) => (
                          <a
                            key={index}
                            href={doc.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center">
                              <FileText className="w-5 h-5 text-gray-600 mr-3" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">{doc.documentType}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(doc.uploadedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <ExternalLink className="w-4 h-4 text-gray-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verification Notes (for verified/rejected) */}
                  {lawyer.verificationNotes && (
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Admin Notes</p>
                      <p className="text-sm text-gray-700">{lawyer.verificationNotes}</p>
                      {lawyer.verifiedAt && (
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(lawyer.verifiedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Actions (only for pending) */}
                  {lawyer.verificationStatus === 'pending' && (
                    <div className="flex space-x-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => openModal(lawyer, 'verify')}
                        className="flex-1 btn-primary flex items-center justify-center"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Approve
                      </button>
                      <button
                        onClick={() => openModal(lawyer, 'reject')}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
                      >
                        <XCircle className="w-5 h-5 mr-2" />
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {modalAction === 'verify' ? 'Verify Lawyer' : 'Reject Verification'}
              </h3>

              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  <strong>{selectedLawyer.userId?.fullName}</strong>
                </p>
                <p className="text-sm text-gray-600">
                  Bar Council: {selectedLawyer.barCouncilNumber}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {modalAction === 'verify' ? 'Notes (Optional)' : 'Rejection Reason *'}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent"
                  placeholder={
                    modalAction === 'verify'
                      ? 'Add any notes about this verification...'
                      : 'Please provide a reason for rejection...'
                  }
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={closeModal}
                  disabled={processing}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={modalAction === 'verify' ? handleVerify : handleReject}
                  disabled={processing}
                  className={`flex-1 font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center ${
                    modalAction === 'verify'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      {modalAction === 'verify' ? (
                        <>
                          <CheckCircle className="w-5 h-5 mr-2" />
                          Approve
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 mr-2" />
                          Reject
                        </>
                      )}
                    </>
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

export default LawyerVerification;
