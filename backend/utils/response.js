/**
 * Standard success response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Success message
 * @param {Object} data - Response data
 */
export const sendSuccess = (res, statusCode, message, data = null) => {
  const response = {
    success: true,
    message: message
  };
  
  if (data !== null) {
    response.data = data;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * Standard error response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Error message
 * @param {Object} error - Error details (only in development)
 */
export const sendError = (res, statusCode, message, error = null) => {
  const response = {
    success: false,
    message: message
  };
  
  // Include error details in development mode
  if (process.env.NODE_ENV === 'development' && error) {
    response.error = error;
  }
  
  return res.status(statusCode).json(response);
};
