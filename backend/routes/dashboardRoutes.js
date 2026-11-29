// backend/routes/dashboardRoutes.js
const express = require('express');
const { getAdminStats, getStudentDashboard } = require('../controllers/dashboardController');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/admin', protect, adminOnly, getAdminStats);
router.get('/student', protect, studentOnly, getStudentDashboard);

module.exports = router;
