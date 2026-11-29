// backend/routes/userRoutes.js
const express = require('express');
const { getProfile, updateProfile, getAllStudents, getStudent, toggleStudentStatus } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Student routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// Admin routes
router.get('/students', protect, adminOnly, getAllStudents);
router.get('/students/:id', protect, adminOnly, getStudent);
router.put('/students/:id/toggle-status', protect, adminOnly, toggleStudentStatus);

module.exports = router;
