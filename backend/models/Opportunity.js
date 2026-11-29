// backend/models/Opportunity.js
const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [150, 'Company name cannot exceed 150 characters'],
    },
    type: {
      type: String,
      required: [true, 'Opportunity type is required'],
      enum: ['internship', 'job', 'part-time', 'freelance', 'research'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    locationType: {
      type: String,
      enum: ['onsite', 'remote', 'hybrid'],
      default: 'onsite',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
    },
    requirements: {
      type: String,
    },
    responsibilities: {
      type: String,
    },
    stipend: {
      type: String,
      trim: true,
    },
    salary: {
      type: String,
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    eligibility: {
      minCGPA: { type: Number, min: 0, max: 10 },
      branches: [{ type: String }],
      years: [{ type: Number }],
      degree: [{ type: String }],
    },
    openings: {
      type: Number,
      min: 1,
      default: 1,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicationCount: {
      type: Number,
      default: 0,
    },
    tags: [{ type: String, trim: true }],
    companyLogo: { type: String },
    companyWebsite: { type: String },
  },
  {
    timestamps: true,
  }
);

// Indexes for search and filter performance
opportunitySchema.index({ title: 'text', company: 'text', description: 'text', tags: 'text' });
opportunitySchema.index({ type: 1 });
opportunitySchema.index({ status: 1 });
opportunitySchema.index({ deadline: 1 });
opportunitySchema.index({ createdAt: -1 });
opportunitySchema.index({ locationType: 1 });

// Virtual: is deadline passed
opportunitySchema.virtual('isExpired').get(function () {
  return this.deadline < new Date();
});

opportunitySchema.set('toJSON', { virtuals: true });
opportunitySchema.set('toObject', { virtuals: true });

const Opportunity = mongoose.model('Opportunity', opportunitySchema);
module.exports = Opportunity;
