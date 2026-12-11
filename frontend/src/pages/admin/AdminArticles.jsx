import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, FileText, Calendar, X, Save, Loader2, Newspaper } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const panelClass = 'bg-[#0e0e18]/90 border border-purple-500/20 rounded-2xl backdrop-blur-sm';
const inputClass =
  'w-full px-4 py-2.5 bg-[#12121c] border border-purple-500/25 rounded-xl text-sm text-slate-200 placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-400/60';
const selectClass = `${inputClass} appearance-none cursor-pointer pr-10`;

function AdminArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'general',
    language: 'en',
    image: '',
    status: 'draft'
  });
  const [saving, setSaving] = useState(false);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await api.get('/articles/admin/all');
      setArticles(response.data.articles);
    } catch (error) {
      toast.error('Failed to load articles');
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchArticles();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const handleDeleteArticle = async (articleId) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      await api.delete(`/articles/admin/${articleId}`);
      toast.success('Article deleted successfully');
      fetchArticles();
    } catch {
      toast.error('Failed to delete article');
    }
  };

  const handleToggleStatus = async (articleId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'published' ? 'draft' : 'published';
      await api.patch(`/articles/admin/${articleId}/status`, { status: newStatus });
      toast.success(`Article ${newStatus === 'published' ? 'published' : 'unpublished'} successfully`);
      fetchArticles();
    } catch {
      toast.error('Failed to update article status');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOpenCreateModal = () => {
    setEditingArticle(null);
    setFormData({
      title: '',
      excerpt: '',
      content: '',
      category: 'general',
      language: 'en',
      image: '',
      status: 'draft'
    });
    setShowCreateModal(true);
  };

  const handleEditArticle = (article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title,
      excerpt: article.excerpt,
      content: article.content || '',
      category: article.category,
      language: article.language || 'en',
      image: article.image || '',
      status: article.status
    });
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingArticle(null);
    setFormData({
      title: '',
      excerpt: '',
      content: '',
      category: 'general',
      language: 'en',
      image: '',
      status: 'draft'
    });
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return false;
    }
    if (formData.title.length < 10) {
      toast.error('Title must be at least 10 characters');
      return false;
    }
    if (!formData.excerpt.trim()) {
      toast.error('Excerpt is required');
      return false;
    }
    if (formData.excerpt.length < 50) {
      toast.error('Excerpt must be at least 50 characters');
      return false;
    }
    if (!formData.content.trim()) {
      toast.error('Content is required');
      return false;
    }
    if (formData.content.length < 100) {
      toast.error('Content must be at least 100 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      if (editingArticle) {
        // Update existing article
        await api.put(`/articles/admin/${editingArticle._id}`, formData);
        toast.success('Article updated successfully');
      } else {
        // Create new article
        await api.post('/articles/admin/create', formData);
        toast.success('Article created successfully');
      }
      handleCloseModal();
      fetchArticles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      property: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
      consumer: 'bg-sky-500/10 text-sky-400 border border-sky-500/30',
      family: 'bg-violet-500/10 text-violet-400 border border-violet-500/30',
      corporate: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
      criminal: 'bg-red-500/10 text-red-400 border border-red-500/30',
      labor: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
    };
    return colors[category] || 'bg-slate-500/10 text-slate-400 border border-slate-500/30';
  };

  const getStatusColor = (status) =>
    status === 'published'
      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
      : 'bg-slate-500/10 text-slate-400 border border-slate-500/30';

  const filteredArticles = articles.filter(article =>
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: articles.length,
    published: articles.filter(a => a.status === 'published').length,
    draft: articles.filter(a => a.status === 'draft').length,
    totalViews: articles.reduce((sum, a) => sum + a.views, 0)
  };

  const statCards = [
    { label: 'Total Articles', value: stats.total, icon: FileText, chip: 'bg-violet-500/10 border-violet-500/30', accent: 'text-violet-400' },
    { label: 'Published', value: stats.published, icon: Save, chip: 'bg-emerald-500/10 border-emerald-500/30', accent: 'text-emerald-400' },
    { label: 'Draft', value: stats.draft, icon: FileText, chip: 'bg-amber-500/10 border-amber-500/30', accent: 'text-amber-400' },
    { label: 'Total Views', value: stats.totalViews, icon: Eye, chip: 'bg-purple-500/10 border-purple-500/30', accent: 'text-purple-400' }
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
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/40 flex-shrink-0">
            <Newspaper className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Article Management</h1>
            <p className="text-slate-400 text-sm mt-1">Create and manage legal articles</p>
          </div>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="relative inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-purple-600/30 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Article
        </button>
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

      {/* Search */}
      <div className={`${panelClass} p-4`}>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredArticles.map((article) => (
          <div key={article._id} className={`${panelClass} hover:border-purple-400/40 transition-all`}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(article.category)}`}>
                  {article.category.charAt(0).toUpperCase() + article.category.slice(1)}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(article.status)}`}>
                  {article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30">
                  {article.language === 'ta' ? 'தமிழ்' : 'EN'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
                {article.title}
              </h3>

              <p className="text-slate-400 text-sm mb-4 line-clamp-3">
                {article.excerpt}
              </p>

              <div className="flex items-center justify-between text-sm text-slate-500 mb-4 pb-4 border-b border-purple-500/10">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  <span>{article.views} views</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleStatus(article._id, article.status)}
                  className={`flex-1 px-3 py-2 text-sm font-semibold rounded-xl transition ${
                    article.status === 'published'
                      ? 'bg-white/5 border border-purple-500/25 text-slate-300 hover:bg-white/10'
                      : 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30'
                  }`}
                >
                  {article.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  onClick={() => handleEditArticle(article)}
                  className="p-2.5 text-purple-400 border border-purple-500/25 rounded-xl hover:bg-purple-500/15 transition"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteArticle(article._id)}
                  className="p-2.5 text-red-400 border border-red-500/25 rounded-xl hover:bg-red-500/15 transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className={`${panelClass} p-12 text-center`}>
          <FileText className="w-14 h-14 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Articles Found</h3>
          <p className="text-slate-500 text-sm mb-5">Create your first article to get started</p>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-semibold text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Article
          </button>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#12121c] border border-purple-500/30 rounded-2xl shadow-2xl shadow-purple-900/40 max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-8 py-6 flex items-center justify-between border-b border-purple-500/15 flex-shrink-0">
              <div>
                <h3 className="text-2xl font-bold text-white">
                  {editingArticle ? 'Edit Article' : 'Create New Article'}
                </h3>
                <p className="text-slate-400 text-sm mt-1">
                  {editingArticle ? 'Update your article details' : 'Share legal knowledge with your audience'}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="overflow-y-auto">
              <div className="p-8 space-y-7">
                {/* Title */}
                <div>
                  <label htmlFor="title" className="block text-base font-semibold text-slate-200 mb-3">
                    Article Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={`${inputClass} text-lg py-3`}
                    placeholder="Enter a compelling title for your article"
                    required
                  />
                  <div className="mt-2">
                    <p className={`text-sm ${formData.title.length >= 10 ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {formData.title.length >= 10 ? 'Title length is good' : `${formData.title.length}/10 characters minimum`}
                    </p>
                  </div>
                </div>

                {/* Category, Language and Status Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="category" className="block text-base font-semibold text-slate-200 mb-3">
                      Category <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className={selectClass}
                        required
                      >
                        <option value="general">📚 General</option>
                        <option value="property">🏠 Property Law</option>
                        <option value="consumer">🛡️ Consumer Law</option>
                        <option value="family">👨‍👩‍👧 Family Law</option>
                        <option value="corporate">🏢 Corporate Law</option>
                        <option value="criminal">⚖️ Criminal Law</option>
                        <option value="labor">👷 Labor Law</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="status" className="block text-base font-semibold text-slate-200 mb-3">
                      Publication Status <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className={selectClass}
                        required
                      >
                        <option value="draft">📝 Draft (Not visible to users)</option>
                        <option value="published">✅ Published (Live on website)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="language" className="block text-base font-semibold text-slate-200 mb-3">
                      Language <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="language"
                        name="language"
                        value={formData.language}
                        onChange={handleChange}
                        className={selectClass}
                        required
                      >
                        <option value="en">English</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Featured Image */}
                <div>
                  <label htmlFor="image" className="block text-base font-semibold text-slate-200 mb-3">
                    Featured Image URL
                    <span className="text-sm font-normal text-slate-500 ml-2">(Optional)</span>
                  </label>
                  <input
                    type="url"
                    id="image"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="https://images.example.com/article-image.jpg"
                  />
                  <p className="text-sm text-slate-500 mt-2">
                    Recommended size: 1200x630px
                  </p>
                </div>

                {/* Excerpt */}
                <div>
                  <label htmlFor="excerpt" className="block text-base font-semibold text-slate-200 mb-3">
                    Article Excerpt <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="excerpt"
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    rows="3"
                    className={`${inputClass} resize-none`}
                    placeholder="Write a compelling summary that will appear in article previews and search results"
                    required
                  />
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm text-slate-500">
                      Brief summary shown on article cards
                    </p>
                    <p className={`text-sm font-medium ${formData.excerpt.length >= 50 ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {formData.excerpt.length}/50
                    </p>
                  </div>
                </div>

                {/* Content */}
                <div>
                  <label htmlFor="content" className="block text-base font-semibold text-slate-200 mb-3">
                    Article Content <span className="text-red-400">*</span>
                  </label>
                  <div className="border border-purple-500/25 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-purple-500/40 transition">
                    <div className="bg-white/[0.03] px-4 py-2 border-b border-purple-500/15">
                      <p className="text-xs text-slate-400 font-medium">
                        Markdown Supported: **bold**, *italic*, ## Headings, [links](url)
                      </p>
                    </div>
                    <textarea
                      id="content"
                      name="content"
                      value={formData.content}
                      onChange={handleChange}
                      rows="14"
                      className="w-full px-4 py-3 bg-transparent border-0 focus:ring-0 font-mono text-sm leading-relaxed resize-none text-slate-200 placeholder-slate-500"
                      placeholder="Write your comprehensive article content here...&#10;&#10;Example structure:&#10;&#10;## Introduction&#10;Brief overview of the topic&#10;&#10;## Key Points&#10;- Important detail 1&#10;- Important detail 2&#10;&#10;## Conclusion&#10;Summary and takeaways"
                      required
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm text-slate-500">
                      Write detailed, informative content
                    </p>
                    <p className={`text-sm font-medium ${formData.content.length >= 100 ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {formData.content.length}/100
                    </p>
                  </div>
                </div>

                {/* Tips Box */}
                <div className="bg-violet-500/10 border border-violet-500/25 rounded-xl p-5">
                  <div className="flex items-start gap-3">
                    <div className="bg-violet-500 p-2 rounded-lg">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-violet-200 mb-2">Writing Tips</h4>
                      <ul className="text-sm text-violet-200/80 space-y-1">
                        <li>Use clear headings to organize your content</li>
                        <li>Include practical examples and real-world scenarios</li>
                        <li>Break down complex legal concepts for general understanding</li>
                        <li>Add bullet points for better readability</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-8 py-5 border-t border-purple-500/15 flex items-center gap-4 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-6 py-3 border border-purple-500/30 text-slate-300 font-semibold rounded-xl hover:bg-white/5 transition-colors"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : editingArticle ? 'Update Article' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
        <p className="text-sm text-emerald-300">
          <strong>Connected:</strong> Real article data from your database. You can create, edit, publish/unpublish, and delete articles.
        </p>
      </div>
    </div>
  );
}

export default AdminArticles;
