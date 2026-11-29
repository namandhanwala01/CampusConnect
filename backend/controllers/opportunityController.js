// backend/controllers/opportunityController.js
const mongoose = require('mongoose');
const Opportunity = require('../models/Opportunity');

// @desc    Get all opportunities (with search, filter, pagination)
// @route   GET /api/opportunities
// @access  Public (but filtered for active only unless admin)
const getOpportunities = async (req, res, next) => {
  try {
    const {
      search,
      type,
      locationType,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    // Non-admins can only see active opportunities
    if (!req.user || req.user.role !== 'admin') {
      query.status = 'active';
      query.deadline = { $gte: new Date() };
    } else if (status) {
      query.status = status;
    }

    // Type filter
    if (type && type !== 'all') query.type = type;

    // Location type filter
    if (locationType && locationType !== 'all') query.locationType = locationType;

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'asc' ? 1 : -1;

    const [opportunities, total] = await Promise.all([
      Opportunity.find(query)
        .populate('postedBy', 'name email')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit)),
      Opportunity.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: opportunities,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single opportunity
// @route   GET /api/opportunities/:id
// @access  Public
const getOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id).populate('postedBy', 'name email');
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }
    res.json({ success: true, data: opportunity });
  } catch (error) {
    next(error);
  }
};

// @desc    Create opportunity
// @route   POST /api/opportunities
// @access  Admin
const createOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.create({
      ...req.body,
      postedBy: req.user._id,
    });
    res.status(201).json({ success: true, message: 'Opportunity created successfully.', data: opportunity });
  } catch (error) {
    next(error);
  }
};

// @desc    Update opportunity
// @route   PUT /api/opportunities/:id
// @access  Admin
const updateOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    ).populate('postedBy', 'name email');

    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }

    res.json({ success: true, message: 'Opportunity updated successfully.', data: opportunity });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete opportunity
// @route   DELETE /api/opportunities/:id
// @access  Admin
const deleteOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }

    // Also delete all applications for this opportunity
    const Application = require('../models/Application');
    await Application.deleteMany({ opportunity: req.params.id });

    res.json({ success: true, message: 'Opportunity and its applications deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOpportunities, getOpportunity, createOpportunity, updateOpportunity, deleteOpportunity };
