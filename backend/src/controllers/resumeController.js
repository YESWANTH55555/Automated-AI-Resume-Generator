const Resume = require('../models/Resume');
const Profile = require('../models/Profile');
const Education = require('../models/Education');
const Project = require('../models/Project');
const Experience = require('../models/Experience');
const Internship = require('../models/Internship');
const Certification = require('../models/Certification');
const Achievement = require('../models/Achievement');
const JobDescription = require('../models/JobDescription');
const aiService = require('../services/aiService');
const exportService = require('../services/exportService');

// Helper to consolidate current user profile data
const getFullProfileData = async (userId) => {
  const profile = await Profile.findOne({ user: userId });
  if (!profile) return null;

  const education = await Education.find({ user: userId }).sort({ startDate: -1 });
  const projects = await Project.find({ user: userId }).sort({ startDate: -1 });
  const experience = await Experience.find({ user: userId }).sort({ startDate: -1 });
  const internships = await Internship.find({ user: userId }).sort({ startDate: -1 });
  const certifications = await Certification.find({ user: userId }).sort({ issueDate: -1 });
  const achievements = await Achievement.find({ user: userId }).sort({ date: -1 });

  return {
    personal: profile.personal || {},
    skills: profile.skills || {},
    education: education || [],
    experience: experience || [],
    internships: internships || [],
    projects: projects || [],
    certifications: certifications || [],
    achievements: achievements || [],
    languages: [],
    interests: []
  };
};

// @desc    Generate/Create tailored resume
// @route   POST /api/resumes/generate
// @access  Private
const generateResume = async (req, res, next) => {
  try {
    const { title, templateId = 'classic', jobId = null } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Please provide a resume title.' });
    }

    // 1. Fetch user profile data
    const profileData = await getFullProfileData(req.user._id);
    if (!profileData) {
      return res.status(400).json({
        success: false,
        message: 'Master profile is empty. Please set up your Profile first.'
      });
    }

    let tailoredData = { ...profileData };
    let matchScore = 0;
    let atsScore = 0;

    // 2. Tailor if Job Description ID is provided
    if (jobId) {
      const job = await JobDescription.findOne({ _id: jobId, user: req.user._id });
      if (!job) {
        return res.status(404).json({ success: false, message: 'Target Job Description not found.' });
      }

      // Trigger AI tailoring
      tailoredData = await aiService.tailorResume(profileData, job);
      matchScore = job.matchResult?.atsScore || 0; // use calculated match score
      atsScore = job.matchResult?.atsScore || 0;
    }

    // 3. Create Resume document
    const resume = new Resume({
      user: req.user._id,
      job: jobId,
      title,
      templateId,
      matchScore,
      atsScore,
      data: tailoredData
    });

    // Save initial version
    resume.versions = [
      {
        versionNumber: 1,
        data: tailoredData,
        updatedAt: new Date()
      }
    ];

    await resume.save();

    res.status(201).json({
      success: true,
      message: 'Resume generated successfully.',
      data: resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all resumes for logged-in user
// @route   GET /api/resumes
// @access  Private
const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ success: true, data: resumes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific resume details
// @route   GET /api/resumes/:id
// @access  Private
const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }
    res.json({ success: true, data: resume });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resume details and auto-track version
// @route   PUT /api/resumes/:id
// @access  Private
const updateResume = async (req, res, next) => {
  try {
    const { title, templateId, data } = req.body;
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    // Capture current data as a new version
    const nextVersionNumber = resume.versions.length + 1;
    resume.versions.push({
      versionNumber: nextVersionNumber,
      data: data || resume.data,
      updatedAt: new Date()
    });

    // Update main fields
    if (title) resume.title = title;
    if (templateId) resume.templateId = templateId;
    if (data) resume.data = data;

    await resume.save();

    res.json({
      success: true,
      message: `Resume updated. Saved as version ${nextVersionNumber}.`,
      data: resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a resume
// @route   DELETE /api/resumes/:id
// @access  Private
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }
    res.json({ success: true, message: 'Resume deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Export resume as A4 PDF using Puppeteer
// @route   POST /api/resumes/:id/export/pdf
// @access  Private
const exportPDF = async (req, res, next) => {
  try {
    const { html } = req.body;

    if (!html) {
      return res.status(400).json({ success: false, message: 'HTML layout string is required.' });
    }

    const pdfBuffer = await exportService.generatePDF(html);

    res.contentType('application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=tailored-resume.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

// @desc    Export resume as customizable Word (.docx) file
// @route   GET /api/resumes/:id/export/docx
// @access  Private
const exportDOCX = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    const docxBuffer = await exportService.generateDOCX(resume.data);

    res.contentType('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title.replace(/\s+/g, '_')}.docx"`);
    res.send(docxBuffer);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateResume,
  getResumes,
  getResumeById,
  updateResume,
  deleteResume,
  exportPDF,
  exportDOCX
};
