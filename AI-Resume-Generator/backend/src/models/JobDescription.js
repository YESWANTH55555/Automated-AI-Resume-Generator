const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    company: {
      type: String,
      default: '',
      trim: true,
    },
    rawText: {
      type: String,
      required: [true, 'Job description text is required'],
    },
    extractedDetails: {
      skills: { type: [String], default: [] },
      keywords: { type: [String], default: [] },
      responsibilities: { type: [String], default: [] },
      qualifications: { type: [String], default: [] },
      experienceYears: { type: Number, default: 0 },
    },
    matchResult: {
      atsScore: { type: Number, default: 0 },
      matchingSkills: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
      recommendations: { type: [String], default: [] },
    }
  },
  {
    timestamps: true,
  }
);

const JobDescription = mongoose.model('JobDescription', jobDescriptionSchema);

module.exports = JobDescription;
