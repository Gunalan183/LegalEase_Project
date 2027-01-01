import Case from '../models/Case.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs';
import { sendRealtimeNotification } from '../socket.js';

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
    
    // Generate unique case ID
    const year = new Date().getFullYear();
    const caseCount = await Case.countDocuments();
    const caseId = `LE-${year}-${String(caseCount + 1001).padStart(4, '0')}`;

    // Create case
    const newCase = await Case.create({
      caseId,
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
    
    const prevHearing = caseItem.nextHearingDate ? new Date(caseItem.nextHearingDate).toISOString().slice(0, 10) : '';
    const prevStatus = caseItem.status;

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

    const newHearing = nextHearingDate ? new Date(nextHearingDate).toISOString().slice(0, 10) : '';
    const hearingChanged = nextHearingDate !== undefined && newHearing !== prevHearing;
    const statusChanged = status && status !== prevStatus;

    await caseItem.save();

    if (hearingChanged) {
      sendRealtimeNotification(caseItem.clientId, {
        title: 'Hearing reminder',
        message: `Case ${caseItem.caseId} next hearing: ${newHearing ? new Date(newHearing).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'unscheduled'}.`,
        type: 'case',
        link: `/client/cases/${caseItem._id}`
      });
    } else if (statusChanged) {
      sendRealtimeNotification(caseItem.clientId, {
        title: 'Case status updated',
        message: `Case ${caseItem.caseId} is now ${status}.`,
        type: 'case',
        link: `/client/cases/${caseItem._id}`
      });
    }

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

    // Notify the other party about the update
    const isLawyer = caseItem.lawyerId.toString() === req.user._id.toString();
    const recipientId = isLawyer ? caseItem.clientId : caseItem.lawyerId;
    sendRealtimeNotification(recipientId, {
      title: `Case update: ${title}`,
      message: `Case ${caseItem.caseId}${description ? ` — ${String(description).slice(0, 100)}` : ''}`,
      type: 'case',
      link: isLawyer ? `/client/cases/${caseItem._id}` : `/lawyer/cases/${caseItem._id}`
    });
    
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

/**
 * @desc    Upload document to case
 * @route   POST /api/cases/:id/documents
 * @access  Private
 */
export const uploadCaseDocument = async (req, res, next) => {
  try {
    const { category, name } = req.body;
    
    if (!req.file) {
      return sendError(res, 400, 'Please upload a file');
    }
    
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      // Clean up uploaded file
      if (req.file && req.file.path) {
        fs.unlinkSync(req.file.path);
      }
      return sendError(res, 404, 'Case not found');
    }
    
    // Check access - only case participants can upload
    if (caseItem.clientId.toString() !== req.user._id.toString() &&
        caseItem.lawyerId.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      // Clean up uploaded file
      if (req.file && req.file.path) {
        fs.unlinkSync(req.file.path);
      }
      return sendError(res, 403, 'Access denied');
    }
    
    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'legalease/case-documents',
      resource_type: 'auto',
      access_mode: 'public'
    });
    
    // Clean up local file
    fs.unlinkSync(req.file.path);
    
    // Add document to case
    const documentName = name || req.file.originalname;
    caseItem.documents.push({
      name: documentName,
      url: result.secure_url,
      category: category || 'general',
      uploadedBy: req.user._id
    });
    
    await caseItem.save();
    
    const newDocument = caseItem.documents[caseItem.documents.length - 1];
    
    return sendSuccess(res, 200, 'Document uploaded successfully', { 
      document: newDocument 
    });
  } catch (error) {
    // Clean up file on error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error cleaning up file:', unlinkError);
      }
    }
    console.error('Upload Document Error:', error);
    next(error);
  }
};

/**
 * @desc    Get all documents for client (from all their cases)
 * @route   GET /api/cases/client/documents
 * @access  Private (Client only)
 */
export const getClientDocuments = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    
    // Find all cases for this client
    const cases = await Case.find({ clientId: req.user._id })
      .select('caseId title documents')
      .populate('documents.uploadedBy', 'fullName');
    
    // Extract all documents with case information
    let allDocuments = [];
    
    cases.forEach(caseItem => {
      if (caseItem.documents && caseItem.documents.length > 0) {
        caseItem.documents.forEach(doc => {
          allDocuments.push({
            _id: doc._id,
            name: doc.name,
            url: doc.url,
            category: doc.category || 'general',
            caseId: caseItem._id,
            caseNumber: caseItem.caseId,
            caseTitle: caseItem.title,
            uploadedBy: doc.uploadedBy,
            uploadedAt: doc.uploadedAt,
            // Calculate file size from URL or set default
            size: 0 // Will be calculated on frontend or can be stored
          });
        });
      }
    });
    
    // Apply filters
    if (category && category !== 'all') {
      allDocuments = allDocuments.filter(doc => doc.category === category);
    }
    
    if (search) {
      const searchLower = search.toLowerCase();
      allDocuments = allDocuments.filter(doc => 
        doc.name.toLowerCase().includes(searchLower) ||
        (doc.caseNumber && doc.caseNumber.toLowerCase().includes(searchLower)) ||
        (doc.caseTitle && doc.caseTitle.toLowerCase().includes(searchLower))
      );
    }
    
    // Sort by upload date (newest first)
    allDocuments.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    
    return sendSuccess(res, 200, 'Documents retrieved successfully', { 
      documents: allDocuments,
      total: allDocuments.length 
    });
  } catch (error) {
    console.error('Get Client Documents Error:', error);
    next(error);
  }
};

/**
 * @desc    Delete document from case
 * @route   DELETE /api/cases/:caseId/documents/:documentId
 * @access  Private
 */
export const deleteCaseDocument = async (req, res, next) => {
  try {
    const { caseId, documentId } = req.params;
    
    const caseItem = await Case.findById(caseId);
    
    if (!caseItem) {
      return sendError(res, 404, 'Case not found');
    }
    
    // Check access - only case participants can delete
    if (caseItem.clientId.toString() !== req.user._id.toString() &&
        caseItem.lawyerId.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      return sendError(res, 403, 'Access denied');
    }
    
    const docIndex = caseItem.documents.findIndex(
      doc => doc._id.toString() === documentId
    );
    
    if (docIndex === -1) {
      return sendError(res, 404, 'Document not found');
    }
    
    const documentUrl = caseItem.documents[docIndex].url;
    
    // Extract public_id from Cloudinary URL
    try {
      const urlParts = documentUrl.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const fileNameWithoutExt = fileName.split('.')[0];
      const publicId = `legalease/case-documents/${fileNameWithoutExt}`;
      
      // Delete from Cloudinary
      await cloudinary.uploader.destroy(publicId);
    } catch (cloudinaryError) {
      console.error('Cloudinary deletion error:', cloudinaryError);
      // Continue with database deletion even if Cloudinary fails
    }
    
    // Remove from database
    caseItem.documents.splice(docIndex, 1);
    await caseItem.save();
    
    return sendSuccess(res, 200, 'Document deleted successfully');
  } catch (error) {
    console.error('Delete Document Error:', error);
    next(error);
  }
};
