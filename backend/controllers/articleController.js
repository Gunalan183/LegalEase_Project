import Article from '../models/Article.js';

/**
 * @desc    Get all articles (public)
 * @route   GET /api/articles
 * @access  Public
 */
export const getAllArticles = async (req, res) => {
  try {
    const { language } = req.query;
    const filter = { status: 'published' };
    if (language === 'en' || language === 'ta') {
      filter.language = language;
    }

    const articles = await Article.find(filter)
      .populate('author', 'fullName')
      .sort({ publishedAt: -1 });

    res.json({
      success: true,
      count: articles.length,
      articles
    });
  } catch (error) {
    console.error('Error getting articles:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get articles'
    });
  }
};

/**
 * @desc    Get single article by ID
 * @route   GET /api/articles/:id
 * @access  Public
 */
export const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('author', 'fullName');

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Increment views
    article.views += 1;
    await article.save();

    res.json({
      success: true,
      article
    });
  } catch (error) {
    console.error('Error getting article:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get article'
    });
  }
};

/**
 * @desc    Get all articles (admin)
 * @route   GET /api/admin/articles
 * @access  Private/Admin
 */
export const getAdminArticles = async (req, res) => {
  try {
    const articles = await Article.find()
      .populate('author', 'fullName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: articles.length,
      articles
    });
  } catch (error) {
    console.error('Error getting admin articles:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get articles'
    });
  }
};

/**
 * @desc    Create article
 * @route   POST /api/admin/articles
 * @access  Private/Admin
 */
export const createArticle = async (req, res) => {
  try {
    const { title, excerpt, content, category, image, status, language } = req.body;

    // Validation
    if (!title || !excerpt || !content || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const article = await Article.create({
      title,
      excerpt,
      content,
      category,
      image,
      status,
      language: language === 'ta' ? 'ta' : 'en',
      author: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      article
    });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create article'
    });
  }
};

/**
 * @desc    Update article
 * @route   PUT /api/admin/articles/:id
 * @access  Private/Admin
 */
export const updateArticle = async (req, res) => {
  try {
    const { title, excerpt, content, category, image, status, language } = req.body;

    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Update fields
    if (title) article.title = title;
    if (excerpt) article.excerpt = excerpt;
    if (content) article.content = content;
    if (category) article.category = category;
    if (image !== undefined) article.image = image;
    if (status) article.status = status;
    if (language === 'en' || language === 'ta') article.language = language;

    await article.save();

    res.json({
      success: true,
      message: 'Article updated successfully',
      article
    });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update article'
    });
  }
};

/**
 * @desc    Toggle article status
 * @route   PATCH /api/admin/articles/:id/status
 * @access  Private/Admin
 */
export const toggleArticleStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    article.status = status;
    await article.save();

    res.json({
      success: true,
      message: `Article ${status === 'published' ? 'published' : 'unpublished'} successfully`,
      article
    });
  } catch (error) {
    console.error('Error toggling article status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update article status'
    });
  }
};

/**
 * @desc    Delete article
 * @route   DELETE /api/admin/articles/:id
 * @access  Private/Admin
 */
export const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete article'
    });
  }
};

/**
 * @desc    Get article statistics
 * @route   GET /api/admin/articles/stats
 * @access  Private/Admin
 */
export const getArticleStats = async (req, res) => {
  try {
    const total = await Article.countDocuments();
    const published = await Article.countDocuments({ status: 'published' });
    const draft = await Article.countDocuments({ status: 'draft' });
    const totalViews = await Article.aggregate([
      { $group: { _id: null, total: { $sum: '$views' } } }
    ]);

    res.json({
      success: true,
      total,
      published,
      draft,
      totalViews: totalViews[0]?.total || 0
    });
  } catch (error) {
    console.error('Error getting article stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get article statistics'
    });
  }
};
