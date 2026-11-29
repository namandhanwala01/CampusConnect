// backend/controllers/applicationController.js
const mongoose = require('mongoose');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');

// @desc    Apply for an opportunity
// @route   POST /api/applications
// @access  Student
const applyForOpportunity = async (req, res, next) => {
  try {
    const { opportunityId, coverLetter, resume, additionalInfo } = req.body;

    // Check opportunity exists and is active
    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }
    if (opportunity.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This opportunity is no longer accepting applications.' });
    }
    if (opportunity.deadline < new Date()) {
      return res.status(400).json({ success: false, message: 'Application deadline has passed.' });
    }

    // Check for duplicate application
    const existing = await Application.findOne({ student: req.user._id, opportunity: opportunityId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already applied for this opportunity.' });
    }

    const application = await Application.create({
      student: req.user._id,
      opportunity: opportunityId,
      coverLetter,
      resume: resume || req.user.profile?.resume,
      additionalInfo,
      statusHistory: [{ status: 'pending', changedAt: new Date() }],
    });

    await application.populate([
      { path: 'student', select: 'name email profile' },
      { path: 'opportunity', select: 'title company type' },
    ]);

    res.status(201).json({ success: true, message: 'Application submitted successfully!', data: application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'You have already applied for this opportunity.' });
    }
    next(error);
  }
};

// @desc    Get student's own applications
// @route   GET /api/applications/my
// @access  Student
const getMyApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { student: req.user._id };
    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('opportunity', 'title company type location deadline status companyLogo')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Application.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: applications,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Withdraw an application
// @route   PUT /api/applications/:id/withdraw
// @access  Student
const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, student: req.user._id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    if (['accepted', 'rejected', 'withdrawn'].includes(application.status)) {
      return res.status(400).json({ success: false, message: `Cannot withdraw an application that is already ${application.status}.` });
    }

    application.status = 'withdrawn';
    application.statusHistory.push({ status: 'withdrawn', changedAt: new Date(), changedBy: req.user._id });
    await application.save();

    res.json({ success: true, message: 'Application withdrawn successfully.', data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Admin
const getAllApplications = async (req, res, next) => {
  try {
    const { status, opportunityId, studentId, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (opportunityId) query.opportunity = opportunityId;
    if (studentId) query.student = studentId;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('student', 'name email profile')
        .populate('opportunity', 'title company type location')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Application.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: applications,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applications for a specific opportunity (Admin)
// @route   GET /api/applications/opportunity/:opportunityId
// @access  Admin
const getApplicationsByOpportunity = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = { opportunity: req.params.opportunityId };
    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('student', 'name email profile')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Application.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: applications,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (Admin)
// @route   PUT /api/applications/:id/status
// @access  Admin
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const validStatuses = ['pending', 'under_review', 'shortlisted', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    application.statusHistory.push({ status, changedAt: new Date(), changedBy: req.user._id, note: adminNote });
    application.status = status;
    if (adminNote) application.adminNote = adminNote;
    await application.save();

    await application.populate([
      { path: 'student', select: 'name email' },
      { path: 'opportunity', select: 'title company' },
    ]);

    res.json({ success: true, message: 'Application status updated.', data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application detail
// @route   GET /api/applications/:id
// @access  Private
const getApplication = async (req, res, next) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') query.student = req.user._id;

    const application = await Application.findOne(query)
      .populate('student', 'name email profile')
      .populate('opportunity');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    res.json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForOpportunity,
  getMyApplications,
  withdrawApplication,
  getAllApplications,
  getApplicationsByOpportunity,
  updateApplicationStatus,
  getApplication,
};
