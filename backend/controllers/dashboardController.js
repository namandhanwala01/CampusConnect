// backend/controllers/dashboardController.js
const mongoose = require('mongoose');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');

// @desc    Get admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Admin
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalOpportunities,
      activeOpportunities,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      recentApplications,
      applicationsByStatus,
      opportunitiesByType,
      monthlyApplications,
    ] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      Opportunity.countDocuments(),
      Opportunity.countDocuments({ status: 'active' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'accepted' }),
      Application.countDocuments({ status: 'rejected' }),
      Application.find()
        .populate('student', 'name email')
        .populate('opportunity', 'title company')
        .sort({ appliedAt: -1 })
        .limit(5),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Opportunity.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$appliedAt' },
              month: { $month: '$appliedAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalOpportunities,
          activeOpportunities,
          totalApplications,
          pendingApplications,
          acceptedApplications,
          rejectedApplications,
        },
        recentApplications,
        applicationsByStatus,
        opportunitiesByType,
        monthlyApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student dashboard data
// @route   GET /api/dashboard/student
// @access  Student
const getStudentDashboard = async (req, res, next) => {
  try {
    const [
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      recentApplications,
      newOpportunities,
    ] = await Promise.all([
      Application.countDocuments({ student: req.user._id }),
      Application.countDocuments({ student: req.user._id, status: 'pending' }),
      Application.countDocuments({ student: req.user._id, status: 'accepted' }),
      Application.countDocuments({ student: req.user._id, status: 'rejected' }),
      Application.find({ student: req.user._id })
        .populate('opportunity', 'title company type status deadline')
        .sort({ appliedAt: -1 })
        .limit(5),
      Opportunity.find({ status: 'active', deadline: { $gte: new Date() } })
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalApplications,
          pendingApplications,
          acceptedApplications,
          rejectedApplications,
        },
        recentApplications,
        newOpportunities,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminStats, getStudentDashboard };
