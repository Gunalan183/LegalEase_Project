import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getArticleById } from '../../data/mockData';

const ArticleDetail = () => {
  const { id } = useParams();
  const article = getArticleById(id);

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Article not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4">
        <Link to="/articles" className="inline-flex items-center text-sm text-navy-700 mb-6">
          <ArrowLeft className="w-4 h-4 mr-1" />
          All articles
        </Link>
        <article className="card">
          <p className="text-xs font-medium text-gold-700 uppercase tracking-wide">{article.category}</p>
          <h1 className="text-3xl font-bold text-navy-900 mt-2">{article.title}</h1>
          <p className="text-sm text-gray-500 mt-3">
            {article.author} · {article.publishedAt} · {article.readTime}
          </p>
          <p className="text-gray-700 leading-relaxed mt-6 whitespace-pre-line">{article.content}</p>
        </article>
      </div>
    </div>
  );
};

export default ArticleDetail;
