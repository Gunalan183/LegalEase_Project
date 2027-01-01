import Lawyer from '../models/Lawyer.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';
import cloudinary from '../config/cloudinary.js';

/**
 * @desc    Get current lawyer's profile
 * @route   GET /api/lawyers/profile
 * @access  Private (Lawyer only)
 */
export const getMyProfile = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id }).populate('userId', 'fullName email phone');
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer profile not found');
    }
    
    return sendSuccess(res, 200, 'Profile retrieved successfully', { lawyer });
  } catch (error) {
    console.error('Get My Profile Error:', error);
    next(error);
  }
};

/**
 * @desc    Update lawyer profile
 * @route   PUT /api/lawyers/profile
 * @access  Private (Lawyer only)
 */
export const updateProfile = async (req, res, next) => {
  try {
    const {
      barCouncilNumber,
      specialization,
      experience,
      education,
      officeAddress,
      consultationFee,
      consultationModes,
      availability,
      languages,
      about,
      achievements,
      isAvailableForAppointment
    } = req.body;
    
    let lawyer = await Lawyer.findOne({ userId: req.user._id });
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer profile not found');
    }
    
    // Update fields
    if (barCouncilNumber) lawyer.barCouncilNumber = barCouncilNumber;
    if (specialization) lawyer.specialization = specialization;
    if (experience !== undefined) lawyer.experience = experience;
    if (education) lawyer.education = education;
    if (officeAddress) lawyer.officeAddress = officeAddress;
    if (consultationFee !== undefined) lawyer.consultationFee = consultationFee;
    if (consultationModes) lawyer.consultationModes = consultationModes;
    if (availability) lawyer.availability = availability;
    if (languages) lawyer.languages = languages;
    if (about) lawyer.about = about;
    if (achievements) lawyer.achievements = achievements;
    if (isAvailableForAppointment !== undefined) lawyer.isAvailableForAppointment = isAvailableForAppointment;

    await lawyer.save();
    
    lawyer = await Lawyer.findOne({ userId: req.user._id }).populate('userId', 'fullName email phone');
    
    return sendSuccess(res, 200, 'Profile updated successfully', { lawyer });
  } catch (error) {
    console.error('Update Profile Error:', error);
    next(error);
  }
};

/**
 * @desc    Mark profile as complete
 * @route   POST /api/lawyers/profile/complete
 * @access  Private (Lawyer only)
 */
export const markProfileComplete = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer profile not found');
    }
    
    // Check if required fields are filled
    if (!lawyer.barCouncilNumber || !lawyer.specialization?.length || 
        lawyer.experience === undefined || !lawyer.education?.length || 
        lawyer.consultationFee === undefined) {
      return sendError(res, 400, 'Please complete all required fields before marking profile as complete');
    }
    
    lawyer.profileCompleted = true;
    await lawyer.save();
    
    return sendSuccess(res, 200, 'Profile marked as complete', { lawyer });
  } catch (error) {
    console.error('Mark Profile Complete Error:', error);
    next(error);
  }
};

/**
 * @desc    Upload verification document
 * @route   POST /api/lawyers/documents
 * @access  Private (Lawyer only)
 */
export const uploadDocument = async (req, res, next) => {
  try {
    const { documentType } = req.body;
    
    if (!req.file) {
      return sendError(res, 400, 'Please upload a file');
    }
    
    // Upload to Cloudinary with public access
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'legalease/lawyer-documents',
      resource_type: 'auto',
      access_mode: 'public',  // Make file publicly accessible
      type: 'upload'          // Use upload delivery type (default, but explicit)
    });
    
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer profile not found');
    }
    
    // Add document
    lawyer.verificationDocuments.push({
      documentType: documentType || 'Other',
      documentUrl: result.secure_url
    });
    
    await lawyer.save();
    
    return sendSuccess(res, 200, 'Document uploaded successfully', { 
      document: lawyer.verificationDocuments[lawyer.verificationDocuments.length - 1]
    });
  } catch (error) {
    console.error('Upload Document Error:', error);
    next(error);
  }
};

/**
 * @desc    Delete verification document
 * @route   DELETE /api/lawyers/documents/:id
 * @access  Private (Lawyer only)
 */
export const deleteDocument = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer profile not found');
    }
    
    const docIndex = lawyer.verificationDocuments.findIndex(
      doc => doc._id.toString() === req.params.id
    );
    
    if (docIndex === -1) {
      return sendError(res, 404, 'Document not found');
    }
    
    // Remove from Cloudinary
    const documentUrl = lawyer.verificationDocuments[docIndex].documentUrl;
    const publicId = documentUrl.split('/').slice(-2).join('/').split('.')[0];
    await cloudinary.uploader.destroy(`legalease/lawyer-documents/${publicId}`);
    
    // Remove from database
    lawyer.verificationDocuments.splice(docIndex, 1);
    await lawyer.save();
    
    return sendSuccess(res, 200, 'Document deleted successfully');
  } catch (error) {
    console.error('Delete Document Error:', error);
    next(error);
  }
};

/**
 * @desc    Get all verified lawyers (with filters)
 * @route   GET /api/lawyers
 * @access  Public
 */
export const getAllLawyers = async (req, res, next) => {
  try {
    const {
      specialization,
      experience,
      city,
      search,
      page = 1,
      limit = 12,
      sortBy = 'rating'
    } = req.query;
    
    // Build query - only verified lawyers
    const query = { verificationStatus: 'verified' };
    
    // Filters
    if (specialization) {
      query.specialization = { $in: specialization.split(',') };
    }
    
    if (experience) {
      const [min, max] = experience.split('-');
      query.experience = { $gte: parseInt(min), $lte: parseInt(max) };
    }
    
    if (city) {
      query['officeAddress.city'] = new RegExp(city, 'i');
    }
    
    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Sort
    let sort = {};
    switch (sortBy) {
      case 'rating':
        sort = { 'rating.average': -1 };
        break;
      case 'experience':
        sort = { experience: -1 };
        break;
      case 'name':
        sort = { 'userId.fullName': 1 };
        break;
      case 'newest':
        sort = { createdAt: -1 };
        break;
      default:
        sort = { 'rating.average': -1 };
    }
    
    // Get lawyers
    let lawyers = await Lawyer.find(query)
      .populate('userId', 'fullName email phone')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    // Search by name if provided
    if (search) {
      lawyers = lawyers.filter(lawyer => 
        lawyer.userId.fullName.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Get total count
    const total = await Lawyer.countDocuments(query);
    
    return sendSuccess(res, 200, 'Lawyers retrieved successfully', {
      lawyers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get All Lawyers Error:', error);
    next(error);
  }
};

/**
 * @desc    Smart lawyer recommendations based on location & specialization
 * @route   GET /api/lawyers/recommend
 * @access  Public
 */
export const getLawyerRecommendations = async (req, res, next) => {
  try {
    const { city, specialization, limit = 6 } = req.query;

    // Base pool: verified lawyers only
    const query = { verificationStatus: 'verified' };

    // If a specialization is given, require it to match
    if (specialization) {
      const specs = String(specialization).split(',').map(s => s.trim()).filter(Boolean);
      if (specs.length > 0) {
        query.specialization = { $in: specs };
      }
    }

    const lawyers = await Lawyer.find(query)
      .populate('userId', 'fullName email phone')
      .limit(200);

    const cityLower = city ? String(city).trim().toLowerCase() : null;

    // When a city is provided, only return lawyers in that city/state
    const matchesCity = (lawyer) => {
      if (!cityLower) return true;
      const lc = (lawyer.officeAddress?.city || '').toLowerCase();
      const ls = (lawyer.officeAddress?.state || '').toLowerCase();
      return Boolean(
        (lc && (lc.includes(cityLower) || cityLower.includes(lc))) ||
        (ls && (ls.includes(cityLower) || cityLower.includes(ls)))
      );
    };

    const cityFiltered = cityLower ? lawyers.filter(matchesCity) : lawyers;

    const scored = cityFiltered.map(lawyer => {
      const reasons = [];
      let score = 0;

      // Specialization match (already filtered when provided, but score anyway)
      if (specialization) {
        score += 40;
        reasons.push('Matching specialization');
      } else if (lawyer.specialization?.length) {
        score += 15;
      }

      // Location match
      if (cityLower && matchesCity(lawyer)) {
        score += 30;
        reasons.push('In your city');
      }

      // Experience (up to 15 points, capped at 20 years)
      const expScore = Math.min((lawyer.experience || 0) / 20, 1) * 15;
      score += expScore;
      if ((lawyer.experience || 0) >= 5) reasons.push(`${lawyer.experience}+ years experience`);

      // Rating (up to 10 points)
      const ratingScore = ((lawyer.rating?.average || 0) / 5) * 10;
      score += ratingScore;

      // Availability bonus
      if (lawyer.isAvailableForAppointment !== false) {
        score += 5;
        reasons.push('Available for appointments');
      }

      // Consultation fee: lower fees get a small bonus (up to 5 points)
      const fee = lawyer.consultationFee;
      if (fee !== undefined && fee !== null) {
        score += fee <= 500 ? 5 : fee <= 1500 ? 3 : 1;
      }

      return {
        ...lawyer.toObject(),
        matchScore: Math.round(score),
        matchReasons: reasons
      };
    });

    // Sort by score desc, then experience desc, then rating desc
    scored.sort((a, b) =>
      b.matchScore - a.matchScore ||
      (b.experience || 0) - (a.experience || 0) ||
      (b.rating?.average || 0) - (a.rating?.average || 0)
    );

    const recommendations = scored.slice(0, parseInt(limit));

    return sendSuccess(res, 200, 'Recommendations retrieved successfully', {
      recommendations,
      count: recommendations.length
    });
  } catch (error) {
    console.error('Get Recommendations Error:', error);
    next(error);
  }
};

/**
 * @desc    Get single lawyer details
 * @route   GET /api/lawyers/:id
 * @access  Public
 */
export const getLawyerById = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id)
      .populate('userId', 'fullName email phone address');
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer not found');
    }
    
    // Only show verified lawyers to public
    if (lawyer.verificationStatus !== 'verified' && req.user?.role !== 'admin') {
      return sendError(res, 403, 'This lawyer profile is not available');
    }
    
    return sendSuccess(res, 200, 'Lawyer retrieved successfully', { lawyer });
  } catch (error) {
    console.error('Get Lawyer By ID Error:', error);
    next(error);
  }
};

/**
 * @desc    Get lawyer by User ID
 * @route   GET /api/lawyers/user/:userId
 * @access  Public
 */
export const getLawyerByUserId = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.params.userId })
      .populate('userId', 'fullName email phone address');
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer not found');
    }
    
    // Only show verified lawyers to public
    if (lawyer.verificationStatus !== 'verified' && req.user?.role !== 'admin') {
      return sendError(res, 403, 'This lawyer profile is not available');
    }
    
    return sendSuccess(res, 200, 'Lawyer retrieved successfully', { lawyer });
  } catch (error) {
    console.error('Get Lawyer By User ID Error:', error);
    next(error);
  }
};

/**
 * @desc    Get pending lawyers for admin verification
 * @route   GET /api/lawyers/admin/pending
 * @access  Private (Admin only)
 */
export const getPendingLawyers = async (req, res, next) => {
  try {
    const { status = 'pending' } = req.query;
    
    const lawyers = await Lawyer.find({ verificationStatus: status })
      .populate('userId', 'fullName email phone')
      .sort({ createdAt: -1 });
    
    return sendSuccess(res, 200, 'Pending lawyers retrieved successfully', { lawyers });
  } catch (error) {
    console.error('Get Pending Lawyers Error:', error);
    next(error);
  }
};

/**
 * @desc    Verify lawyer
 * @route   PUT /api/lawyers/admin/verify/:id
 * @access  Private (Admin only)
 */
export const verifyLawyer = async (req, res, next) => {
  try {
    const { notes } = req.body;
    
    const lawyer = await Lawyer.findById(req.params.id);
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer not found');
    }
    
    lawyer.verificationStatus = 'verified';
    lawyer.verificationNotes = notes || '';
    lawyer.verifiedBy = req.user._id;
    lawyer.verifiedAt = Date.now();
    
    await lawyer.save();
    
    return sendSuccess(res, 200, 'Lawyer verified successfully', { lawyer });
  } catch (error) {
    console.error('Verify Lawyer Error:', error);
    next(error);
  }
};

/**
 * @desc    Reject lawyer verification
 * @route   PUT /api/lawyers/admin/reject/:id
 * @access  Private (Admin only)
 */
export const rejectLawyer = async (req, res, next) => {
  try {
    const { notes } = req.body;
    
    if (!notes) {
      return sendError(res, 400, 'Please provide rejection reason');
    }
    
    const lawyer = await Lawyer.findById(req.params.id);
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer not found');
    }
    
    lawyer.verificationStatus = 'rejected';
    lawyer.verificationNotes = notes;
    lawyer.verifiedBy = req.user._id;
    lawyer.verifiedAt = Date.now();
    
    await lawyer.save();
    
    return sendSuccess(res, 200, 'Lawyer verification rejected', { lawyer });
  } catch (error) {
    console.error('Reject Lawyer Error:', error);
    next(error);
  }
};

/**
 * @desc    Get lawyer statistics
 * @route   GET /api/lawyers/stats
 * @access  Private (Lawyer only)
 */
export const getLawyerStats = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer profile not found');
    }
    
    const stats = {
      totalCases: lawyer.totalCases,
      rating: lawyer.rating,
      verificationStatus: lawyer.verificationStatus,
      profileCompleted: lawyer.profileCompleted,
      documentsUploaded: lawyer.verificationDocuments.length
    };
    
    return sendSuccess(res, 200, 'Statistics retrieved successfully', { stats });
  } catch (error) {
    console.error('Get Lawyer Stats Error:', error);
    next(error);
  }
};
