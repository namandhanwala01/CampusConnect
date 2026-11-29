// backend/models/Application.js
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: [true, 'Opportunity reference is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
    coverLetter: {
      type: String,
      maxlength: [2000, 'Cover letter cannot exceed 2000 characters'],
    },
    resume: {
      type: String, // URL to resume at time of application
    },
    additionalInfo: {
      type: String,
      maxlength: [1000],
    },
    statusHistory: [
      {
        status: {
          type: String,
          enum: ['pending', 'under_review', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
        },
        changedAt: { type: Date, default: Date.now },
        note: { type: String },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    adminNote: {
      type: String,
      maxlength: 500,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications from the same student for the same opportunity
applicationSchema.index({ student: 1, opportunity: 1 }, { unique: true });
applicationSchema.index({ student: 1 });
applicationSchema.index({ opportunity: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ appliedAt: -1 });

// Pre-save: add to status history when status changes
applicationSchema.pre('save', function (next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
  next();
});

// Post-save: update opportunity application count
applicationSchema.post('save', async function (doc) {
  try {
    const Opportunity = mongoose.model('Opportunity');
    const count = await mongoose.model('Application').countDocuments({ opportunity: doc.opportunity });
    await Opportunity.findByIdAndUpdate(doc.opportunity, { applicationCount: count });
  } catch (err) {
    // Non-critical — don't break the save
    console.error('Failed to update applicationCount:', err.message);
  }
});

const Application = mongoose.model('Application', applicationSchema);
module.exports = Application;
