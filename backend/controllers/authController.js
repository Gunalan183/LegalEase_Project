import User from '../models/User.js';
import Lawyer from '../models/Lawyer.js';
import OTP from '../models/OTP.js';
import { sendTokenResponse } from '../utils/jwt.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { generateOTP, verifyOTP } from '../utils/otpUtils.js';
import { sendOTPEmail } from '../services/emailService.js';

/**
 * @desc    Send OTP for registration
 * @route   POST /api/auth/register/send-otp
 * @access  Public
 */
export const sendRegistrationOTP = async (req, res, next) => {
  try {
    console.log('\n🔵 Registration OTP Request Received');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    const { fullName, phone, role } = req.body;
    const email = req.body.email?.trim().toLowerCase();
    
    console.log(`📝 Processing registration for: ${email} (Role: ${role})`);
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`❌ User already exists: ${email}`);
      return sendError(res, 400, 'User with this email already exists');
    }
    
    // Check if phone number already exists
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      console.log(`❌ Phone already exists: ${phone}`);
      return sendError(res, 400, 'User with this phone number already exists');
    }
    
    // Generate OTP
    const otp = generateOTP();
    console.log(`🔑 Generated OTP: ${otp}`);
    
    // Delete any existing unverified OTPs for this email and purpose
    await OTP.deleteMany({ email, purpose: 'registration', isVerified: false });
    console.log(`🗑️  Cleaned up old OTPs for: ${email}`);
    
    // Store OTP in database
    await OTP.create({
      email,
      otp,
      purpose: 'registration'
    });
    console.log(`💾 OTP saved to database`);
    
    // Send OTP via email
    console.log(`📧 Attempting to send email to: ${email}`);
    await sendOTPEmail(email, otp, 'registration');
    console.log(`✅ OTP email sent successfully to: ${email}`);
    
    // Store registration data temporarily in session or return success
    // Note: In production, you might want to encrypt this data
    return sendSuccess(res, 200, 'OTP sent successfully to your email', {
      email,
      message: 'Please verify OTP within 10 minutes'
    });
    
  } catch (error) {
    console.error('❌ Send Registration OTP Error:', error);
    console.error('Error Stack:', error.stack);
    next(error);
  }
};

/**
 * @desc    Verify OTP and complete registration
 * @route   POST /api/auth/register/verify-otp
 * @access  Public
 */
export const verifyRegistrationOTP = async (req, res, next) => {
  try {
    const { otp, fullName, phone, role } = req.body;
    const email = req.body.email?.trim().toLowerCase();
    
    // Find the OTP
    const otpRecord = await OTP.findOne({
      email,
      purpose: 'registration',
      isVerified: false
    }).sort({ createdAt: -1 }); // Get the most recent OTP
    
    if (!otpRecord) {
      return sendError(res, 400, 'OTP not found or already verified');
    }
    
    // Check if OTP is expired
    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return sendError(res, 400, 'OTP has expired. Please request a new one');
    }
    
    // Verify OTP
    if (!verifyOTP(otp, otpRecord.otp)) {
      return sendError(res, 400, 'Invalid OTP');
    }
    
    // Mark OTP as verified
    otpRecord.isVerified = true;
    await otpRecord.save();
    
    // Generate a secure random password for OTP-based registration
    // User can reset it later if needed
    const crypto = await import('crypto');
    const randomPassword = crypto.randomBytes(32).toString('hex');
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash(randomPassword, 10);
    
    // Create user
    const user = await User.create({
      fullName,
      email,
      phone,
      password: hashedPassword,
      role: role || 'client',
      isEmailVerified: true // Email is verified via OTP
    });
    
    // If role is lawyer, create a blank profile to complete
    if (user.role === 'lawyer') {
      await Lawyer.findOneAndUpdate(
        { userId: user._id },
        { $setOnInsert: { userId: user._id } },
        { upsert: true, new: true }
      );
    }
    
    // Delete the OTP record after successful registration
    await OTP.deleteOne({ _id: otpRecord._id });
    
    // Send token response
    sendTokenResponse(user, 201, res, 'Registration successful');
    
  } catch (error) {
    console.error('Verify Registration OTP Error:', error);
    next(error);
  }
};

/**
 * @desc    Register new user (Legacy - without OTP)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 400, 'User with this email already exists');
    }
    
    // Check if phone number already exists
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return sendError(res, 400, 'User with this phone number already exists');
    }
    
    // Create user
    const user = await User.create({
      fullName,
      email,
      phone,
      password,
      role: role || 'client'
    });
    
    // If role is lawyer, create empty lawyer profile
    if (user.role === 'lawyer') {
      await Lawyer.create({
        userId: user._id,
        barCouncilNumber: '', // To be filled later
        specialization: [],
        experience: 0,
        education: [],
        officeAddress: {
          street: '',
          city: '',
          state: '',
          zipCode: ''
        },
        consultationFee: 0,
        consultationModes: []
      });
    }
    
    // Send token response
    sendTokenResponse(user, 201, res, 'Registration successful');
    
  } catch (error) {
    console.error('Register Error:', error);
    next(error);
  }
};

/**
 * @desc    Send OTP for login
 * @route   POST /api/auth/login/send-otp
 * @access  Public
 */
export const sendLoginOTP = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    
    // Find user
    const user = await User.findOne({ email });
    
    if (!user) {
      return sendError(res, 404, 'No account found with this email');
    }
    
    // Check if user is active
    if (!user.isActive) {
      return sendError(res, 403, 'Your account has been deactivated. Please contact support.');
    }
    
    // Generate OTP
    const otp = generateOTP();
    
    // Delete any existing unverified OTPs for this email and purpose
    await OTP.deleteMany({ email, purpose: 'login', isVerified: false });
    
    // Store OTP in database
    await OTP.create({
      email,
      otp,
      purpose: 'login'
    });
    
    // Send OTP via email
    await sendOTPEmail(email, otp, 'login');
    
    return sendSuccess(res, 200, 'OTP sent successfully to your email', {
      email,
      message: 'Please verify OTP within 10 minutes'
    });
    
  } catch (error) {
    console.error('Send Login OTP Error:', error);
    next(error);
  }
};

/**
 * @desc    Verify OTP and complete login
 * @route   POST /api/auth/login/verify-otp
 * @access  Public
 */
export const verifyLoginOTP = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { otp } = req.body;
    
    // Find the OTP
    const otpRecord = await OTP.findOne({
      email,
      purpose: 'login',
      isVerified: false
    }).sort({ createdAt: -1 }); // Get the most recent OTP
    
    if (!otpRecord) {
      return sendError(res, 400, 'OTP not found or already verified');
    }
    
    // Check if OTP is expired
    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return sendError(res, 400, 'OTP has expired. Please request a new one');
    }
    
    // Verify OTP
    if (!verifyOTP(otp, otpRecord.otp)) {
      return sendError(res, 400, 'Invalid OTP');
    }
    
    // Mark OTP as verified
    otpRecord.isVerified = true;
    await otpRecord.save();
    
    // Find user
    const user = await User.findOne({ email });
    
    if (!user) {
      return sendError(res, 404, 'User not found');
    }
    
    // Update last login
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });
    
    // Delete the OTP record after successful login
    await OTP.deleteOne({ _id: otpRecord._id });
    
    // Send token response
    sendTokenResponse(user, 200, res, 'Login successful');
    
  } catch (error) {
    console.error('Verify Login OTP Error:', error);
    next(error);
  }
};

/**
 * @desc    Login user (Legacy - with password)
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return sendError(res, 401, 'Invalid email or password');
    }
    
    // Check if user is active
    if (!user.isActive) {
      return sendError(res, 403, 'Your account has been deactivated. Please contact support.');
    }
    
    // Verify password
    const isPasswordCorrect = await user.comparePassword(password);
    
    if (!isPasswordCorrect) {
      return sendError(res, 401, 'Invalid email or password');
    }
    
    // Update last login
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });
    
    // Send token response
    sendTokenResponse(user, 200, res, 'Login successful');
    
  } catch (error) {
    console.error('Login Error:', error);
    next(error);
  }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res, next) => {
  try {
    const user = req.user;
    
    // If user is a lawyer, get lawyer profile too
    let lawyerProfile = null;
    if (user.role === 'lawyer') {
      lawyerProfile = await Lawyer.findOne({ userId: user._id });
    }
    
    return sendSuccess(res, 200, 'User retrieved successfully', {
      user,
      lawyerProfile
    });
    
  } catch (error) {
    console.error('Get Me Error:', error);
    next(error);
  }
};

/**
 * @desc    Logout user / clear cookie
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = async (req, res, next) => {
  try {
    // Clear cookie
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000), // 10 seconds
      httpOnly: true
    });
    
    return sendSuccess(res, 200, 'Logged out successfully');
    
  } catch (error) {
    console.error('Logout Error:', error);
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, address } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return sendError(res, 404, 'User not found');
    }
    
    // Update fields
    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    
    await user.save();
    
    return sendSuccess(res, 200, 'Profile updated successfully', { user });
    
  } catch (error) {
    console.error('Update Profile Error:', error);
    next(error);
  }
};

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Get user with password
    const user = await User.findById(req.user._id).select('+password');
    
    if (!user) {
      return sendError(res, 404, 'User not found');
    }
    
    // Check current password
    const isPasswordCorrect = await user.comparePassword(currentPassword);
    
    if (!isPasswordCorrect) {
      return sendError(res, 401, 'Current password is incorrect');
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    return sendSuccess(res, 200, 'Password changed successfully');
    
  } catch (error) {
    console.error('Change Password Error:', error);
    next(error);
  }
};
