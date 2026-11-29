// backend/controllers/userController.js
const User = require('../models/User');
const Application = require('../models/Application');

// @desc    Get student profile
// @route   GET /api/users/profile
// @access  Private (Student)
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile
// @route   PUT /api/users/profile
// @access  Private (Student)
const updateProfile = async (req, res, next) => {
  try {
    const { name, profile } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (profile) {
      // Merge profile fields
      Object.keys(profile).forEach((key) => {
        updateData[`profile.${key}`] = profile[key];
      });
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updateData }, { new: true, runValidators: true });

    res.json({ success: true, message: 'Profile updated successfully.', data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (Admin)
// @route   GET /api/users/students
// @access  Admin
const getAllStudents = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20, isActive } = req.query;
    const query = { role: 'student' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'profile.college': { $regex: search, $options: 'i' } },
      ];
    }

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [students, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: students,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student (Admin)
// @route   GET /api/users/students/:id
// @access  Admin
const getStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).select('-password');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    // Also get their applications
    const applications = await Application.find({ student: req.params.id })
      .populate('opportunity', 'title company type')
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: student, applications });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle student active status (Admin)
// @route   PUT /api/users/students/:id/toggle-status
// @access  Admin
const toggleStudentStatus = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    student.isActive = !student.isActive;
    await student.save();

    res.json({
      success: true,
      message: `Student ${student.isActive ? 'activated' : 'deactivated'} successfully.`,
      data: { isActive: student.isActive },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getAllStudents, getStudent, toggleStudentStatus };
