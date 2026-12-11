import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { uploadDocument, deleteDocument } from '../../services/lawyerService';
import {
  FileText,
  Upload,
  Eye,
  Download,
  Trash2,
  Search,
  Filter,
  File,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  FolderOpen,
  Loader2
} from 'lucide-react';

const Documents = () => {
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [uploadingFile, setUploadingFile] = useState(null);
  const [selectedDocumentType, setSelectedDocumentType] = useState('Other Document');
  const [showUploadModal, setShowUploadModal] = useState(false);

  const DOCUMENT_TYPES = [
    'Bar Council Certificate',
    'Educational Certificate',
    'Identity Proof',
    'Practice Certificate',
    'Other Document'
  ];

  const extractFileNameFromUrl = (url) => {
    if (!url) return 'Unknown';
    try {
      const parts = url.split('/');
      const fileNameWithExt = parts[parts.length - 1];
      // Extract filename from Cloudinary URL pattern
      return decodeURIComponent(fileNameWithExt.split('.')[0] + '.pdf');
    } catch {
      return 'Document.pdf';
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      // Fetch lawyer profile which contains verification documents
      const response = await api.get('/lawyers/profile/me');

      const lawyer = response.data?.data?.lawyer || response.data?.lawyer;
      if (response.data?.success && lawyer) {
        const docs = lawyer.verificationDocuments || [];

        // Transform documents to match our UI structure
        const transformedDocs = docs.map(doc => ({
          id: doc._id,
          name: extractFileNameFromUrl(doc.documentUrl),
          type: doc.documentType,
          size: 'N/A', // Size not stored in current schema
          uploadedAt: doc.uploadedAt || lawyer.createdAt,
          status: lawyer.verificationStatus === 'verified' ? 'verified' :
                  lawyer.verificationStatus === 'rejected' ? 'rejected' : 'pending',
          url: doc.documentUrl
        }));

        setDocuments(transformedDocs);
      }
    } catch (error) {
      toast.error('Failed to load documents');
      console.error('Error fetching documents:', error);
      setDocuments([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchDocuments();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, JPEG, and PNG files are allowed');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setUploadingFile(file.name);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', selectedDocumentType);

      await uploadDocument(formData);

      toast.success('Document uploaded successfully!');
      setShowUploadModal(false);
      fetchDocuments();
    } catch (error) {
      toast.error(error.message || 'Failed to upload document');
      console.error('Error uploading document:', error);
    } finally {
      setUploadingFile(null);
      event.target.value = '';
    }
  };

  const handleDelete = async (docId) => {
    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) return;

    try {
      await deleteDocument(docId);
      toast.success('Document deleted successfully');
      fetchDocuments();
    } catch (error) {
      toast.error(error.message || 'Failed to delete document');
      console.error('Error deleting document:', error);
    }
  };

  const handleView = (doc) => {
    if (doc.url) {
      window.open(doc.url, '_blank');
    } else {
      toast.error('Document URL not available');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5" />
            Verified
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            Pending
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <AlertCircle className="w-3.5 h-3.5" />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || doc.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const documentTypes = ['all', ...new Set(documents.map(doc => doc.type))];

  const fieldClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/60 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  const statCards = [
    { label: 'Total Documents', value: documents.length, icon: FileText, chip: 'bg-navy-50 text-navy-700' },
    { label: 'Verified', value: documents.filter(d => d.status === 'verified').length, icon: CheckCircle, chip: 'bg-emerald-50 text-emerald-600' },
    { label: 'Pending', value: documents.filter(d => d.status === 'pending').length, icon: Clock, chip: 'bg-amber-50 text-amber-600' },
    { label: 'Rejected', value: documents.filter(d => d.status === 'rejected').length, icon: AlertCircle, chip: 'bg-red-50 text-red-600' }
  ];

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
                <FolderOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">My Documents</h1>
                <p className="text-navy-100/80 text-sm mt-1">Manage your verification and professional documents</p>
              </div>
            </div>
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-gold-500/25 hover:shadow-lg self-start sm:self-auto"
            >
              <Upload className="w-4 h-4" />
              Upload Document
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
                All documents are fetched from and uploaded to MongoDB with Cloudinary storage!
              </p>
              <div className="bg-white/15 rounded-xl p-3 text-sm">
                <p className="font-semibold mb-1">Current Features:</p>
                <ul className="space-y-1 text-emerald-50 text-xs sm:text-sm">
                  <li>• Real-time document upload to Cloudinary</li>
                  <li>• Document list from MongoDB database</li>
                  <li>• View PDFs directly in browser</li>
                  <li>• Delete documents with database sync</li>
                  <li>• Document verification status tracking</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${fieldClass} pl-11`}
              />
            </div>

            {/* Filter */}
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className={`${fieldClass} pl-11 pr-10 appearance-none cursor-pointer`}
              >
                {documentTypes.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Types' : type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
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

        {/* Documents List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-16 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-3" />
            <p className="text-slate-500">Loading documents...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No documents found</h3>
            <p className="text-slate-500 mb-6">
              {searchTerm || filterType !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Upload your first document to get started'}
            </p>
            {!searchTerm && filterType === 'all' && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
              >
                <Upload className="w-5 h-5" />
                Upload Document
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/80 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Document
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Size
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Uploaded
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-navy-50/40 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-9 h-9 rounded-lg bg-navy-50 flex items-center justify-center mr-3 flex-shrink-0">
                            <File className="w-4 h-4 text-navy-700" />
                          </div>
                          <span className="text-sm font-semibold text-navy-900">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
                          {doc.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-500">{doc.size}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-500">
                          {new Date(doc.uploadedAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(doc.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleView(doc)}
                            className="p-2 text-navy-700 hover:bg-navy-50 rounded-lg transition"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toast('Download feature coming soon')}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(doc.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {uploadingFile && (
          <div className="fixed bottom-4 right-4 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 max-w-sm z-50 flex items-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-navy-700 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-navy-900">Uploading...</p>
              <p className="text-xs text-slate-500 truncate">{uploadingFile}</p>
            </div>
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-navy-800 to-navy-900 text-white px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-gold-500 p-2 rounded-xl">
                    <Upload className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Upload Document</h3>
                    <p className="text-navy-200 text-xs">Add a verification document</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowUploadModal(false)}
                  disabled={!!uploadingFile}
                  className="p-2 hover:bg-white/10 rounded-lg transition disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Document Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedDocumentType}
                    onChange={(e) => setSelectedDocumentType(e.target.value)}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    {DOCUMENT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Select File <span className="text-red-500">*</span>
                  </label>
                  <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-gold-400 hover:bg-gold-50/40 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-9 h-9 text-navy-400 mb-2" />
                      <p className="text-sm text-slate-600">
                        <span className="font-semibold text-navy-800">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-slate-400 mt-1">PDF, PNG, or JPG (max 10MB)</p>
                    </div>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      disabled={!!uploadingFile}
                    />
                  </label>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-800">
                    <strong>Note:</strong> Uploaded documents will be reviewed by admin for verification.
                  </p>
                </div>
              </div>

              <div className="flex justify-end px-6 py-4 border-t border-slate-100 bg-slate-50/60">
                <button
                  onClick={() => setShowUploadModal(false)}
                  disabled={!!uploadingFile}
                  className="px-5 py-2.5 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-semibold rounded-xl transition disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Documents;
