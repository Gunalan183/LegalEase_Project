import { useState, useEffect } from 'react';
import { FileText, Download, Upload, Trash2, Eye, Search, Filter, File, Scale, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getClientDocuments, getClientCases, uploadCaseDocument, deleteCaseDocument } from '../../services/caseService';

function ClientDocuments() {
  const [documents, setDocuments] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedCase, setSelectedCase] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('general');

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await getClientDocuments({
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        search: searchTerm || undefined
      });
      
      if (response.success) {
        setDocuments(response.data.documents || []);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load documents');
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCases = async () => {
    try {
      const response = await getClientCases();
      if (response.success) {
        setCases(response.data.cases || []);
        // Auto-select first case if available
        if (response.data.cases && response.data.cases.length > 0) {
          setSelectedCase(response.data.cases[0]._id);
        }
      }
    } catch (error) {
      console.error('Error fetching cases:', error);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [categoryFilter, searchTerm]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, JPG, and PNG files are allowed');
      return;
    }

    // Validate case selection
    if (!selectedCase) {
      toast.error('Please select a case for this document');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('document', file);
      formData.append('category', selectedCategory);
      formData.append('name', file.name);

      const response = await uploadCaseDocument(selectedCase, formData);
      
      if (response.success) {
        toast.success('Document uploaded successfully');
        setUploadModalOpen(false);
        fetchDocuments(); // Refresh the list
        e.target.value = ''; // Reset file input
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload document');
      console.error('Error uploading document:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const response = await deleteCaseDocument(doc.caseId, doc._id);
      
      if (response.success) {
        toast.success('Document deleted successfully');
        fetchDocuments(); // Refresh the list
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete document');
      console.error('Error deleting document:', error);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      property: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      contract: 'bg-blue-50 text-blue-700 border border-blue-200',
      identity: 'bg-purple-50 text-purple-700 border border-purple-200',
      court: 'bg-red-50 text-red-700 border border-red-200',
      general: 'bg-slate-100 text-slate-600 border border-slate-200'
    };
    return colors[category] || 'bg-slate-100 text-slate-600 border border-slate-200';
  };

  const filteredDocuments = documents;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-700 mb-4"></div>
          <p className="text-slate-500 text-sm">Loading your documents...</p>
        </div>
      </div>
    );
  }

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
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">My Documents</h1>
                <p className="text-navy-100/80 text-sm mt-1">Manage your legal documents securely</p>
              </div>
            </div>

            <button
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-gold-500/25 hover:shadow-lg self-start sm:self-auto"
            >
              <Upload className="w-4 h-4" />
              Upload Document
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by document name or case number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white appearance-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="property">Property</option>
                <option value="contract">Contract</option>
                <option value="identity">Identity</option>
                <option value="court">Court</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        {filteredDocuments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No Documents Found</h3>
            <p className="text-slate-500 mb-6">
              {searchTerm || categoryFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Upload your first document to get started'}
            </p>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
            >
              <Upload className="w-5 h-5" />
              Upload Document
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDocuments.map((doc) => (
              <div
                key={doc._id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-navy-200 transition-all p-5 flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-navy-50 rounded-xl flex items-center justify-center">
                    <File className="w-6 h-6 text-navy-700" />
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(doc.category)}`}>
                    {doc.category.charAt(0).toUpperCase() + doc.category.slice(1)}
                  </span>
                </div>

                <h3 className="text-base font-bold text-navy-900 mb-1.5 truncate">{doc.name}</h3>

                {doc.caseNumber && (
                  <p className="text-sm text-slate-500 mb-2">
                    Case: <span className="font-semibold text-slate-700">{doc.caseNumber}</span>
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-slate-400 mb-4 mt-auto">
                  <span>{doc.size ? `${doc.size} MB` : 'N/A'}</span>
                  <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => window.open(doc.url, '_blank')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-xl transition-colors text-sm font-semibold"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                  <a
                    href={doc.url}
                    download
                    className="px-3 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleDelete(doc)}
                    className="px-3 py-2 border border-red-200 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {uploadModalOpen && (
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full mx-4 shadow-2xl">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <div className="w-11 h-11 bg-navy-50 rounded-xl flex items-center justify-center mb-3">
                    <Upload className="w-5 h-5 text-navy-700" />
                  </div>
                  <h3 className="text-xl font-bold text-navy-900">Upload Document</h3>
                </div>
                <button
                  onClick={() => setUploadModalOpen(false)}
                  disabled={uploading}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cases.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-slate-600 mb-4">You need to have a case to upload documents.</p>
                  <p className="text-sm text-slate-500">Please contact your lawyer to create a case first.</p>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Select Case *
                    </label>
                    <select
                      value={selectedCase}
                      onChange={(e) => setSelectedCase(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white cursor-pointer"
                      disabled={uploading}
                    >
                      {cases.map((caseItem) => (
                        <option key={caseItem._id} value={caseItem._id}>
                          {caseItem.caseId} - {caseItem.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Category
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white cursor-pointer"
                      disabled={uploading}
                    >
                      <option value="general">General</option>
                      <option value="property">Property</option>
                      <option value="contract">Contract</option>
                      <option value="identity">Identity</option>
                      <option value="court">Court</option>
                    </select>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Choose File *
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleUpload}
                      disabled={uploading}
                      className="w-full px-4 py-3 border border-dashed border-slate-300 rounded-xl bg-slate-50/50 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-navy-800 file:text-white file:text-sm file:font-semibold hover:file:bg-navy-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <p className="text-xs text-slate-400 mt-2">
                      Accepted formats: PDF, JPG, PNG (Max 10MB)
                    </p>
                  </div>

                  {uploading && (
                    <div className="mb-4 text-center">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-navy-700"></div>
                      <p className="text-sm text-slate-500 mt-2">Uploading...</p>
                    </div>
                  )}

                  <button
                    onClick={() => setUploadModalOpen(false)}
                    disabled={uploading}
                    className="w-full px-4 py-3 border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ClientDocuments;
