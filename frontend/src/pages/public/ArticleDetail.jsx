import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';

const ArticleDetail = () => {
  const { id } = useParams();
  const { i18n } = useTranslation();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/articles/${id}`);
        setArticle(response.data.article);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-navy-600 animate-spin" />
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Article not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4">
        <Link to="/articles" className="inline-flex items-center text-sm text-navy-700 mb-6 hover:text-navy-900">
          <ArrowLeft className="w-4 h-4 mr-1" />
          All articles
        </Link>
        <article className="card">
          <p className="text-xs font-medium text-gold-700 uppercase tracking-wide">
            {article.category} · {article.language === 'ta' ? 'தமிழ்' : 'English'}
          </p>
          <h1 className="text-3xl font-bold text-navy-900 mt-2">{article.title}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-500 mt-3">
            <span className="flex items-center gap-1">
              <User className="w-4 h-4" />
              {article.author?.fullName || 'LegalEase'}
            </span>
            {article.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(article.publishedAt).toLocaleDateString(i18n.language?.startsWith('ta') ? 'ta-IN' : 'en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            )}
          </div>
          {article.excerpt && (
            <p className="text-gray-600 italic mt-4 border-l-4 border-gold-400 pl-4">{article.excerpt}</p>
          )}
          <div className="text-gray-700 leading-relaxed mt-6 whitespace-pre-line">
            {article.content}
          </div>
        </article>
      </div>
    </div>
  );
};

export default ArticleDetail;
