// backend/routes/opportunityRoutes.js
const express = require('express');
const { body } = require('express-validator');
const {
  getOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
} = require('../controllers/opportunityController');
const { protect, adminOnly, requireDB } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

const opportunityValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 5, max: 200 }),
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('type').isIn(['internship', 'job', 'part-time', 'freelance', 'research']).withMessage('Invalid opportunity type'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 20 }),
  body('deadline').isISO8601().withMessage('Valid deadline date is required'),
];

router.get('/', requireDB, getOpportunities);
router.get('/:id', requireDB, getOpportunity);
router.post('/', protect, adminOnly, opportunityValidation, validate, createOpportunity);
router.put('/:id', protect, adminOnly, opportunityValidation, validate, updateOpportunity);
router.delete('/:id', protect, adminOnly, deleteOpportunity);

module.exports = router;
