import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

/**
 * Protect routes - Verify JWT token
 * Adds user object to req.user
 */
export const protect = async (req, res, next) => {
  try {
    let token;
    
    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Check for token in cookies
    else if (req.cookies.token) {
      token = req.cookies.token;
    }
    
    // Check if token exists
    if (!token) {
      return sendError(res, 401, 'Not authorized to access this route. Please login.');
    }
    
    try {
      // Verify token
      const decoded = verifyToken(token);
      
      // Get user from database (exclude password)
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return sendError(res, 404, 'User not found. Token may be invalid.');
      }
      
      // Check if user is active
      if (!user.isActive) {
        return sendError(res, 403, 'Your account has been deactivated. Please contact support.');
      }
      
      // Attach user to request object
      req.user = user;
      next();
      
    } catch (error) {
      return sendError(res, 401, 'Token is invalid or has expired. Please login again.');
    }
    
  } catch (error) {
    return sendError(res, 500, 'Error in authentication', error.message);
  }
};

/**
 * Authorize specific roles
 * Usage: authorize('admin', 'lawyer')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Not authorized. Please login first.');
    }
    
    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `User role '${req.user.role}' is not authorized to access this route`
      );
    }
    
    next();
  };
};

/**
 * Check if lawyer is verified
 * Only for lawyer-specific routes
 */
export const verifyLawyer = async (req, res, next) => {
  try {
    if (req.user.role !== 'lawyer') {
      return sendError(res, 403, 'This route is only accessible to lawyers');
    }
    
    if (!req.user.isVerified) {
      return sendError(
        res,
        403,
        'Your lawyer profile is not verified yet. Please wait for admin approval.'
      );
    }
    
    next();
  } catch (error) {
    return sendError(res, 500, 'Error in lawyer verification', error.message);
  }
};

/**
 * Admin only middleware
 * Ensures only admin users can access the route
 */
export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 401, 'Not authorized. Please login first.');
  }
  
  if (req.user.role !== 'admin') {
    return sendError(res, 403, 'Access denied. Admin privileges required.');
  }
  
  next();
};
