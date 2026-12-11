import jwt from 'jsonwebtoken';

/**
 * Generate JWT token for user
 * @param {String} userId - User's MongoDB ID
 * @returns {String} - JWT token
 */
export const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Verify JWT token
 * @param {String} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Send token in cookie and response
 * @param {Object} user - User object
 * @param {Number} statusCode - HTTP status code
 * @param {Object} res - Express response object
 * @param {String} message - Response message
 */
export const sendTokenResponse = (user, statusCode, res, message) => {
  // Generate token
  const token = generateToken(user._id);
  
  // Cookie options
  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true, // Prevents XSS attacks
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict' // CSRF protection
  };
  
  // Remove password from user object
  const userObject = user.toSafeObject ? user.toSafeObject() : user.toObject();
  delete userObject.password;
  
  // Send response
  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      message: message,
      data: {
        token: token,
        user: userObject
      }
    });
};
