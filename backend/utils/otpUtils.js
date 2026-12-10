import crypto from 'crypto';

/**
 * Generate a 6-digit OTP
 */
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Verify if OTP matches
 */
export const verifyOTP = (inputOTP, storedOTP) => {
  return String(inputOTP ?? '').trim() === String(storedOTP ?? '').trim();
};
