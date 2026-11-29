// backend/routes/applicationRoutes.js
const express = require('express');
const { body } = require('express-validator');
const {
  applyForOpportunity,
  getMyApplications,
  withdrawApplication,
  getAllApplications,
  getApplicationsByOpportunity,
  updateApplicationStatus,
  getApplication,
} = require('../controllers/applicationController');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// Student routes
router.post(
  '/',
  protect,
  studentOnly,
  [body('opportunityId').notEmpty().withMessage('Opportunity ID is required')],
  validate,
  applyForOpportunity
);
router.get('/my', protect, studentOnly, getMyApplications);
router.put('/:id/withdraw', protect, studentOnly, withdrawApplication);

// Admin routes — specific paths MUST come before /:id wildcard
router.get('/', protect, adminOnly, getAllApplications);
router.get('/opportunity/:opportunityId', protect, adminOnly, getApplicationsByOpportunity);
router.put(
  '/:id/status',
  protect,
  adminOnly,
  [body('status').notEmpty().withMessage('Status is required')],
  validate,
  updateApplicationStatus
);

// Shared (by id — student can only see their own, admin sees all)
// IMPORTANT: Keep this LAST among GET routes — wildcard /:id must not shadow /opportunity/:id
router.get('/:id', protect, getApplication);

module.exports = router;
