const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobDescription',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Resume title is required'],
      trim: true,
    },
    templateId: {
      type: String,
      enum: ['classic', 'modern', 'minimal', 'two-column'],
      default: 'classic',
    },
    atsScore: {
      type: Number,
      default: 0,
    },
    matchScore: {
      type: Number,
      default: 0,
    },
    data: {
      personal: {
        name: { type: String, default: '' },
        title: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        location: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        github: { type: String, default: '' },
        portfolio: { type: String, default: '' },
        summary: { type: String, default: '' },
      },
      skills: {
        languages: { type: [String], default: [] },
        frontend: { type: [String], default: [] },
        backend: { type: [String], default: [] },
        database: { type: [String], default: [] },
        tools: { type: [String], default: [] },
        softSkills: { type: [String], default: [] },
      },
      education: [
        {
          institution: { type: String, default: '' },
          degree: { type: String, default: '' },
          field: { type: String, default: '' },
          startDate: { type: Date },
          endDate: { type: Date },
          current: { type: Boolean, default: false },
          gpa: { type: String, default: '' },
          coursework: { type: [String], default: [] },
        }
      ],
      experience: [
        {
          company: { type: String, default: '' },
          position: { type: String, default: '' },
          location: { type: String, default: '' },
          startDate: { type: Date },
          endDate: { type: Date },
          current: { type: Boolean, default: false },
          responsibilities: { type: [String], default: [] },
          achievements: { type: [String], default: [] },
          technologies: { type: [String], default: [] },
        }
      ],
      internships: [
        {
          company: { type: String, default: '' },
          position: { type: String, default: '' },
          location: { type: String, default: '' },
          startDate: { type: Date },
          endDate: { type: Date },
          current: { type: Boolean, default: false },
          description: { type: String, default: '' },
          responsibilities: { type: [String], default: [] },
          achievements: { type: [String], default: [] },
          technologies: { type: [String], default: [] },
        }
      ],
      projects: [
        {
          title: { type: String, default: '' },
          description: { type: String, default: '' },
          technologies: { type: [String], default: [] },
          role: { type: String, default: '' },
          startDate: { type: Date },
          endDate: { type: Date },
          current: { type: Boolean, default: false },
          url: { type: String, default: '' },
          contributions: { type: String, default: '' },
        }
      ],
      certifications: [
        {
          title: { type: String, default: '' },
          issuer: { type: String, default: '' },
          issueDate: { type: Date },
          credentialId: { type: String, default: '' },
          url: { type: String, default: '' },
        }
      ],
      achievements: [
        {
          title: { type: String, default: '' },
          description: { type: String, default: '' },
          date: { type: Date },
        }
      ],
      languages: [
        {
          language: { type: String, default: '' },
          proficiency: { type: String, default: '' },
        }
      ],
      interests: { type: [String], default: [] }
    },
    versions: [
      {
        versionNumber: { type: Number, required: true },
        data: { type: Object, required: true },
        updatedAt: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true,
  }
);

const Resume = mongoose.model('Resume', resumeSchema);

module.exports = Resume;
