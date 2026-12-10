import Case from '../models/Case.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

/**
 * @desc    Get all cases for lawyer
 * @route   GET /api/cases/lawyer
 * @access  Private (Lawyer only)
 */
export const getLawyerCases = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    
    const query = { lawyerId: req.user._id };
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { caseId: { $regex: search, $options: 'i' } },
        { caseNumber: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (page - 1) * limit;
    
    const cases = await Case.find(query)
      .populate('clientId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Case.countDocuments(query);
    
    return sendSuccess(res, 200, 'Cases retrieved successfully', {
      cases,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get Lawyer Cases Error:', error);
    next(error);
  }
};

/**
 * @desc    Get case statistics for lawyer
 * @route   GET /api/cases/lawyer/stats
 * @access  Private (Lawyer only)
 */
export const getLawyerCaseStats = async (req, res, next) => {
  try {
    const total = await Case.countDocuments({ lawyerId: req.user._id });
    const active = await Case.countDocuments({ lawyerId: req.user._id, status: 'active' });
    const pending = await Case.countDocuments({ lawyerId: req.user._id, status: 'pending' });
    const closed = await Case.countDocuments({ lawyerId: req.user._id, status: 'closed' });
    const dismissed = await Case.countDocuments({ lawyerId: req.user._id, status: 'dismissed' });
    
    return sendSuccess(res, 200, 'Statistics retrieved successfully', {
      total,
      active,
      pending,
      closed,
      dismissed
    });
  } catch (error) {
    console.error('Get Case Stats Error:', error);
    next(error);
  }
};

/**
 * @desc    Get single case details
 * @route   GET /api/cases/:id
 * @access  Private
 */
export const getCaseById = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id)
      .populate('clientId', 'fullName email phone')
      .populate('lawyerId', 'fullName email phone')
      .populate('timeline.addedBy', 'fullName')
      .populate('documents.uploadedBy', 'fullName');
    
    if (!caseItem) {
      return sendError(res, 404, 'Case not found');
    }
    
    // Check if user has access to this case
    if (caseItem.lawyerId._id.toString() !== req.user._id.toString() &&
        caseItem.clientId._id.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      return sendError(res, 403, 'Access denied');
    }
    
    return sendSuccess(res, 200, 'Case retrieved successfully', { case: caseItem });
  } catch (error) {
    console.error('Get Case By ID Error:', error);
    next(error);
  }
};

/**
 * @desc    Create new case
 * @route   POST /api/cases
 * @access  Private (Lawyer only)
 */
export const createCase = async (req, res, next) => {
  try {
    const {
      title,
      description,
      clientId,
      caseType,
      court,
      caseNumber,
      filingDate,
      nextHearingDate,
      priority,
      notes,
      estimatedValue
    } = req.body;
    
    // Validate required fields
    if (!title || !clientId) {
      return sendError(res, 400, 'Title and client are required');
    }
    
    // Verify client exists
    const client = await User.findById(clientId);
    if (!client || client.role !== 'client') {
      return sendError(res, 400, 'Invalid client');
    }
    
    // Create case
    const newCase = await Case.create({
      title,
      description,
      clientId,
      lawyerId: req.user._id,
      caseType,
      court,
      caseNumber,
      filingDate: filingDate || Date.now(),
      nextHearingDate,
      priority: priority || 'medium',
      notes,
      estimatedValue,
      timeline: [{
        title: 'Case created',
        description: 'Case registered in the system',
        addedBy: req.user._id
      }]
    });
    
    const populatedCase = await Case.findById(newCase._id)
      .populate('clientId', 'fullName email phone')
      .populate('lawyerId', 'fullName email phone');
    
    return sendSuccess(res, 201, 'Case created successfully', { case: populatedCase });
  } catch (error) {
    console.error('Create Case Error:', error);
    next(error);
  }
};

/**
 * @desc    Update case
 * @route   PUT /api/cases/:id
 * @access  Private (Lawyer only)
 */
export const updateCase = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      return sendError(res, 404, 'Case not found');
    }
    
    // Check if user owns this case
    if (caseItem.lawyerId.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Access denied');
    }
    
    const {
      title,
      description,
      status,
      caseType,
      court,
      caseNumber,
      nextHearingDate,
      priority,
      notes,
      estimatedValue
    } = req.body;
    
    // Update fields
    if (title) caseItem.title = title;
    if (description !== undefined) caseItem.description = description;
    if (status) caseItem.status = status;
    if (caseType) caseItem.caseType = caseType;
    if (court !== undefined) caseItem.court = court;
    if (caseNumber !== undefined) caseItem.caseNumber = caseNumber;
    if (nextHearingDate !== undefined) caseItem.nextHearingDate = nextHearingDate;
    if (priority) caseItem.priority = priority;
    if (notes !== undefined) caseItem.notes = notes;
    if (estimatedValue !== undefined) caseItem.estimatedValue = estimatedValue;
    
    await caseItem.save();
    
    const populatedCase = await Case.findById(caseItem._id)
      .populate('clientId', 'fullName email phone')
      .populate('lawyerId', 'fullName email phone');
    
    return sendSuccess(res, 200, 'Case updated successfully', { case: populatedCase });
  } catch (error) {
    console.error('Update Case Error:', error);
    next(error);
  }
};

/**
 * @desc    Delete case
 * @route   DELETE /api/cases/:id
 * @access  Private (Lawyer only)
 */
export const deleteCase = async (req, res, next) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      return sendError(res, 404, 'Case not found');
    }
    
    // Check if user owns this case
    if (caseItem.lawyerId.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Access denied');
    }
    
    await Case.findByIdAndDelete(req.params.id);
    
    return sendSuccess(res, 200, 'Case deleted successfully');
  } catch (error) {
    console.error('Delete Case Error:', error);
    next(error);
  }
};

/**
 * @desc    Add timeline entry to case
 * @route   POST /api/cases/:id/timeline
 * @access  Private
 */
export const addTimelineEntry = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    
    if (!title) {
      return sendError(res, 400, 'Timeline title is required');
    }
    
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      return sendError(res, 404, 'Case not found');
    }
    
    // Check access
    if (caseItem.lawyerId.toString() !== req.user._id.toString() &&
        caseItem.clientId.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Access denied');
    }
    
    caseItem.timeline.push({
      title,
      description,
      addedBy: req.user._id
    });
    
    await caseItem.save();
    
    const populatedCase = await Case.findById(caseItem._id)
      .populate('timeline.addedBy', 'fullName');
    
    return sendSuccess(res, 200, 'Timeline entry added', { case: populatedCase });
  } catch (error) {
    console.error('Add Timeline Error:', error);
    next(error);
  }
};

/**
 * @desc    Get all cases for client
 * @route   GET /api/cases/client
 * @access  Private (Client only)
 */
export const getClientCases = async (req, res, next) => {
  try {
    const cases = await Case.find({ clientId: req.user._id })
      .populate('lawyerId', 'fullName email phone')
      .sort({ createdAt: -1 });
    
    return sendSuccess(res, 200, 'Cases retrieved successfully', { cases });
  } catch (error) {
    console.error('Get Client Cases Error:', error);
    next(error);
  }
};
