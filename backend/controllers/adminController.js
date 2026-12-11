import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import Lawyer from '../models/Lawyer.js';
import Appointment from '../models/Appointment.js';
import cloudinary from '../config/cloudinary.js';

/**
 * @desc    Get user statistics
 * @route   GET /api/admin/users/stats
 * @access  Private/Admin
 */
export const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalLawyers = await User.countDocuments({ role: 'lawyer' });
    const activeUsers = await User.countDocuments({ isActive: true });

    res.json({
      success: true,
      total: totalUsers,
      clients: totalClients,
      lawyers: totalLawyers,
      active: activeUsers
    });
  } catch (error) {
    console.error('Error getting user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user statistics'
    });
  }
};

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Error getting all users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    });
  }
};

/**
 * @desc    Get all lawyers (admin)
 * @route   GET /api/admin/lawyers
 * @access  Private/Admin
 */
export const getAllLawyers = async (req, res) => {
  try {
    const lawyers = await Lawyer.find()
      .populate('userId', 'fullName email phone')
      .sort({ createdAt: -1 });

    // Transform data to include user info at top level
    const transformedLawyers = lawyers.map(lawyer => ({
      _id: lawyer._id,
      fullName: lawyer.userId?.fullName,
      email: lawyer.userId?.email,
      phone: lawyer.userId?.phone,
      barCouncilNumber: lawyer.barCouncilNumber,
      specialization: lawyer.specialization,
      experience: lawyer.experience,
      city: lawyer.officeAddress?.city,
      state: lawyer.officeAddress?.state,
      verificationStatus: lawyer.verificationStatus,
      isProfileComplete: lawyer.isProfileComplete,
      createdAt: lawyer.createdAt
    }));

    res.json({
      success: true,
      count: transformedLawyers.length,
      lawyers: transformedLawyers
    });
  } catch (error) {
    console.error('Error getting all lawyers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get lawyers'
    });
  }
};

/**
 * @desc    Get single lawyer details (admin)
 * @route   GET /api/admin/lawyers/:id
 * @access  Private/Admin
 */
export const getLawyerById = async (req, res) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id)
      .populate('userId', 'fullName email phone');

    if (!lawyer) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer not found'
      });
    }

    res.json({
      success: true,
      lawyer
    });
  } catch (error) {
    console.error('Error getting lawyer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get lawyer'
    });
  }
};

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private/Admin
 */
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Error toggling user status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

/**
 * @desc    Get appointment statistics
 * @route   GET /api/admin/appointments/stats
 * @access  Private/Admin
 */
export const getAppointmentStats = async (req, res) => {
  try {
    const total = await Appointment.countDocuments();
    const pending = await Appointment.countDocuments({ status: 'pending' });
    const confirmed = await Appointment.countDocuments({ status: 'confirmed' });
    const completed = await Appointment.countDocuments({ status: 'completed' });
    const cancelled = await Appointment.countDocuments({ status: 'cancelled' });

    res.json({
      success: true,
      total,
      pending,
      confirmed,
      completed,
      cancelled
    });
  } catch (error) {
    console.error('Error getting appointment stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointment statistics'
    });
  }
};

/**
 * @desc    Get all appointments
 * @route   GET /api/admin/appointments
 * @access  Private/Admin
 */
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('clientId', 'fullName email phone')
      .populate('lawyerId', 'fullName email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    console.error('Error getting all appointments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointments'
    });
  }
};

/**
 * @desc    Get system status checks
 * @route   GET /api/admin/system-status
 * @access  Private/Admin
 */
export const getSystemStatus = async (req, res) => {
  try {
    // Database check via mongoose connection state
    const dbState = mongoose.connection.readyState;
    const database = dbState === 1 ? 'operational' : 'down';

    // Email service check (SMTP verify)
    let email = 'not_configured';
    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
          }
        });
        await transporter.verify();
        email = 'operational';
      } catch (error) {
        console.error('Email service check failed:', error.message);
        email = 'down';
      }
    }

    // Cloud storage check (Cloudinary ping)
    let cloud = 'not_configured';
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        await cloudinary.api.ping();
        cloud = 'operational';
      } catch (error) {
        console.error('Cloudinary check failed:', error.message);
        cloud = 'down';
      }
    }

    return res.json({
      success: true,
      services: {
        api: 'operational',
        database,
        email,
        cloud
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('System status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get system status'
    });
  }
};
