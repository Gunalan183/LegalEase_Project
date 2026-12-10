import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, User, ArrowRight, BookOpen, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      // This endpoint doesn't exist yet - will be created in Phase 6
      // const response = await api.get('/articles');
      // setArticles(response.data.articles);
      
      // Mock data for now
      setArticles([
        {
          _id: '1',
          title: 'Understanding Property Rights in India',
          excerpt: 'A comprehensive guide to property ownership, transfer, and disputes in the Indian legal system.',
          category: 'property',
          author: { name: 'Advocate Rajesh Kumar', role: 'Property Law Expert' },
          readTime: 8,
          publishedAt: '2024-11-20T10:00:00Z',
          image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=400&fit=crop',
          views: 1250
        },
        {
          _id: '2',
          title: 'Consumer Protection Laws: Your Rights',
          excerpt: 'Learn about your rights as a consumer and how to file complaints against unfair trade practices.',
          category: 'consumer',
          author: { name: 'Advocate Priya Sharma', role: 'Consumer Rights Advocate' },
          readTime: 6,
          publishedAt: '2024-11-18T14:30:00Z',
          image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=400&fit=crop',
          views: 980
        },
        {
          _id: '3',
          title: 'Family Law Basics: Marriage and Divorce',
          excerpt: 'Essential information about marriage registration, divorce procedures, and alimony rights.',
          category: 'family',
          author: { name: 'Advocate Meera Iyer', role: 'Family Law Specialist' },
          readTime: 10,
          publishedAt: '2024-11-15T09:00:00Z',
          image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=400&fit=crop',
          views: 2340
        },
        {
          _id: '4',
          title: 'Starting a Business: Legal Requirements',
          excerpt: 'Everything you need to know about registering a company, compliance, and business laws in India.',
          category: 'corporate',
          author: { name: 'Advocate Vikram Malhotra', role: 'Corporate Law Consultant' },
          readTime: 12,
          publishedAt: '2024-11-12T11:00:00Z',
          image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&h=400&fit=crop',
          views: 1890
        },
        {
          _id: '5',
          title: 'Cybercrime Laws in India',
          excerpt: 'Understanding cybercrime, online fraud, and legal remedies available under IT Act.',
          category: 'criminal',
          author: { name: 'Advocate Ananya Reddy', role: 'Cyber Law Expert' },
          readTime: 7,
          publishedAt: '2024-11-10T16:00:00Z',
          image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=400&fit=crop',
          views: 1560
        },
        {
          _id: '6',
          title: 'Employment Rights and Labor Laws',
          excerpt: 'Know your workplace rights, termination procedures, and legal protections for employees.',
          category: 'labor',
          author: { name: 'Advocate Suresh Nair', role: 'Labor Law Specialist' },
          readTime: 9,
          publishedAt: '2024-11-08T10:30:00Z',
          image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&h=400&fit=crop',
          views: 1120
        }
      ]);
    } catch (error) {
      toast.error('Failed to load articles');
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Legal Articles & Resources</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Stay informed with expert insights on various legal topics
        </p>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search articles..."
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
              <option value="all">All Categories</option>
              <option value="property">Property Law</option>
              <option value="consumer">Consumer Law</option>
              <option value="family">Family Law</option>
              <option value="corporate">Corporate Law</option>
              <option value="criminal">Criminal Law</option>
              <option value="labor">Labor Law</option>
            </select>
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Articles Found</h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticles.map((article) => (
            <article key={article._id} className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
              {/* Article Image */}
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={article.image} 
                  alt={article.title}
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
                />
                <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(article.category)}`}>
                  {article.category.charAt(0).toUpperCase() + article.category.slice(1)}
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
                    <div>
                      <p className="text-sm font-medium text-gray-900">{article.author.name}</p>
                      <p className="text-xs text-gray-500">{article.author.role}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(article.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                    <span>{article.readTime} min read</span>
                  </div>
                  <Link
                    to={`/articles/${article._id}`}
                    className="text-navy-600 hover:text-navy-700 font-medium flex items-center gap-1"
                  >
                    Read More
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Info Banner */}
      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> These are sample articles. Full article management features will be available in Phase 6.
        </p>
      </div>
    </div>
  );
}

export default Articles;
