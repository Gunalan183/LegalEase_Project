import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, User, ArrowRight, BookOpen, Filter } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../../services/api';

function Articles() {
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.language?.startsWith('ta') ? 'ta' : 'en';
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await api.get('/articles', {
        params: { language: currentLanguage }
      });
      setArticles(response.data.articles || []);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLanguage]);

  const getCategoryColor = (category) => {
    const colors = {
      property: 'bg-green-100 text-green-800',
      consumer: 'bg-blue-100 text-blue-800',
      family: 'bg-purple-100 text-purple-800',
      corporate: 'bg-yellow-100 text-yellow-800',
      criminal: 'bg-red-100 text-red-800',
      labor: 'bg-indigo-100 text-indigo-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || article.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{t('articles.title')}</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          {t('articles.subtitle')}
        </p>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('articles.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent appearance-none"
            >
              <option value="all">{t('articles.allCategories')}</option>
              <option value="property">{t('articles.property')}</option>
              <option value="consumer">{t('articles.consumer')}</option>
              <option value="family">{t('articles.family')}</option>
              <option value="corporate">{t('articles.corporate')}</option>
              <option value="criminal">{t('articles.criminal')}</option>
              <option value="labor">{t('articles.labor')}</option>
              <option value="general">{t('articles.general')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('articles.noArticles')}</h3>
          <p className="text-gray-600">
            {t('articles.noArticlesHint')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticles.map((article) => (
            <article key={article._id} className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
              {/* Article Image */}
              <div className="relative h-48 overflow-hidden bg-navy-50">
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-navy-200" />
                  </div>
                )}
                <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(article.category)}`}>
                  {t(`articles.${article.category}`, article.category.charAt(0).toUpperCase() + article.category.slice(1))}
                </span>
              </div>

              {/* Article Content */}
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-navy-600 transition-colors">
                  <Link to={`/articles/${article._id}`}>
                    {article.title}
                  </Link>
                </h2>

                <p className="text-gray-600 mb-4 line-clamp-3">
                  {article.excerpt}
                </p>

                {/* Author & Meta */}
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <p className="text-sm font-medium text-gray-900">{article.author?.fullName || 'LegalEase'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {article.publishedAt
                        ? new Date(article.publishedAt).toLocaleDateString(currentLanguage === 'ta' ? 'ta-IN' : 'en-US', {
                            month: 'short',
                            day: 'numeric'
                          })
                        : ''}
                    </span>
                  </div>
                  <Link
                    to={`/articles/${article._id}`}
                    className="text-navy-600 hover:text-navy-700 font-medium flex items-center gap-1"
                  >
                    {t('articles.readMore')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Articles;
