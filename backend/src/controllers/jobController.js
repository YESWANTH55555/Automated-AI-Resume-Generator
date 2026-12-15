const JobDescription = require('../models/JobDescription');
const Profile = require('../models/Profile');
const Education = require('../models/Education');
const Project = require('../models/Project');
const Experience = require('../models/Experience');
const Internship = require('../models/Internship');
const Certification = require('../models/Certification');
const Achievement = require('../models/Achievement');
const aiService = require('../services/aiService');
const parserService = require('../services/parserService');

// Helper to consolidate profile text for keywords search
const getProfileKeywords = (profileData) => {
  const words = new Set();
  
  // Add skills
  if (profileData.skills) {
    Object.values(profileData.skills).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(s => words.add(s.toLowerCase().trim()));
      }
    });
  }

  // Add experience info
  if (Array.isArray(profileData.experience)) {
    profileData.experience.forEach(exp => {
      if (exp.position) words.add(exp.position.toLowerCase().trim());
      if (exp.company) words.add(exp.company.toLowerCase().trim());
      if (Array.isArray(exp.responsibilities)) {
        exp.responsibilities.forEach(r => r.split(/\s+/).forEach(w => words.add(w.toLowerCase().replace(/[^a-z0-9#+]/g, ''))));
      }
      if (Array.isArray(exp.technologies)) {
        exp.technologies.forEach(t => words.add(t.toLowerCase().trim()));
      }
    });
  }

  // Add projects
  if (Array.isArray(profileData.projects)) {
    profileData.projects.forEach(proj => {
      if (proj.title) words.add(proj.title.toLowerCase().trim());
      if (proj.description) proj.description.split(/\s+/).forEach(w => words.add(w.toLowerCase().replace(/[^a-z0-9#+]/g, '')));
      if (Array.isArray(proj.technologies)) {
        proj.technologies.forEach(t => words.add(t.toLowerCase().trim()));
      }
    });
  }

  return words;
};

// @desc    Create job description (upload or text paste)
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res, next) => {
  try {
    let rawText = '';
    let title = req.body.title || '';
    let company = req.body.company || '';

    // Handle file upload
    if (req.file) {
      const buffer = req.file.buffer;
      const mimetype = req.file.mimetype;

      if (mimetype === 'application/pdf') {
        rawText = await parserService.parsePDF(buffer);
      } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        rawText = await parserService.parseDOCX(buffer);
      } else {
        rawText = buffer.toString('utf-8');
      }

      if (!title) {
        // Use clean version of original file name as title
        title = req.file.originalname.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
      }
    } else {
      // Handle pasted text
      rawText = req.body.rawText || '';
    }

    if (!rawText || !rawText.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide job description text or upload a file.' });
    }

    if (!title) {
      title = 'Target Job Role';
    }

    // Save job description skeleton
    const newJob = new JobDescription({
      user: req.user._id,
      title,
      company,
      rawText
    });

    // Run AI analysis immediately to populate extracted skills, keywords, responsibilities, etc.
    const analysis = await aiService.analyzeJobDescription(rawText);
    newJob.extractedDetails = {
      skills: analysis.skills || [],
      keywords: analysis.keywords || [],
      responsibilities: analysis.responsibilities || [],
      qualifications: analysis.qualifications || [],
      experienceYears: analysis.experienceYears || 0
    };

    await newJob.save();

    res.status(201).json({
      success: true,
      message: 'Job description added and analyzed successfully.',
      data: newJob
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs for logged-in user
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res, next) => {
  try {
    const jobs = await JobDescription.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: jobs });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Private
const getJobById = async (req, res, next) => {
  try {
    const job = await JobDescription.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job description not found.' });
    }
    res.json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete job description
// @route   DELETE /api/jobs/:id
// @access  Private
const deleteJob = async (req, res, next) => {
  try {
    const job = await JobDescription.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job description not found.' });
    }
    res.json({ success: true, message: 'Job description deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Analyze profile match with job description (ATS & Gap analysis)
// @route   POST /api/jobs/:id/match
// @access  Private
const matchProfile = async (req, res, next) => {
  try {
    const job = await JobDescription.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job description not found.' });
    }

    // Retrieve consolidated user profile
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(400).json({ success: false, message: 'Please set up your profile details before matching.' });
    }

    const education = await Education.find({ user: req.user._id });
    const experience = await Experience.find({ user: req.user._id });
    const projects = await Project.find({ user: req.user._id });
    const internships = await Internship.find({ user: req.user._id });
    const certifications = await Certification.find({ user: req.user._id });
    const achievements = await Achievement.find({ user: req.user._id });

    const consolidatedProfile = {
      personal: profile.personal,
      skills: profile.skills,
      education,
      experience,
      projects,
      internships,
      certifications,
      achievements
    };

    const profileWords = getProfileKeywords(consolidatedProfile);

    // Calculate skills match
    const jobSkills = job.extractedDetails.skills || [];
    const matchingSkills = [];
    const missingSkills = [];

    jobSkills.forEach(skill => {
      const skillLower = skill.toLowerCase().trim();
      
      // Look for skill in profile keywords
      let found = false;
      
      // 1. Direct comparison
      if (profileWords.has(skillLower)) {
        found = true;
      } else {
        // 2. Substring matching (e.g. "React" matches "React.js")
        for (const word of profileWords) {
          if (word.includes(skillLower) || skillLower.includes(word)) {
            found = true;
            break;
          }
        }
      }

      if (found) {
        matchingSkills.push(skill);
      } else {
        missingSkills.push(skill);
      }
    });

    // Calculate scores
    const skillsScore = jobSkills.length > 0 ? (matchingSkills.length / jobSkills.length) * 100 : 80;
    
    // Calculate total experience years from experience and internships
    let userExperienceYears = 0;
    const calculateYears = (items) => {
      let months = 0;
      items.forEach(item => {
        const start = new Date(item.startDate);
        const end = item.current ? new Date() : new Date(item.endDate);
        if (!isNaN(start) && !isNaN(end)) {
          months += (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
        }
      });
      return months / 12;
    };
    userExperienceYears += calculateYears(experience);
    userExperienceYears += calculateYears(internships) * 0.5; // Internships count as half weight

    const requiredExpYears = job.extractedDetails.experienceYears || 0;
    let experienceScore = 100;
    if (requiredExpYears > 0) {
      experienceScore = Math.min((userExperienceYears / requiredExpYears) * 100, 100);
    }

    // Keyword match density
    const jobKeywords = job.extractedDetails.keywords || [];
    let matchingKeywordsCount = 0;
    jobKeywords.forEach(kw => {
      if (profileWords.has(kw.toLowerCase().trim())) {
        matchingKeywordsCount++;
      }
    });
    const keywordsScore = jobKeywords.length > 0 ? (matchingKeywordsCount / jobKeywords.length) * 100 : 80;

    // Overall ATS compatibility score (Weighted)
    // 50% Skills, 30% Experience, 20% Keywords match
    const atsScore = Math.round((skillsScore * 0.5) + (experienceScore * 0.3) + (keywordsScore * 0.2));

    // Construct recommendations
    const recommendations = [];
    if (missingSkills.length > 0) {
      recommendations.push(`Add key technical skills requested: ${missingSkills.slice(0, 3).join(', ')} to your Skills Matrix.`);
    }
    if (userExperienceYears < requiredExpYears) {
      recommendations.push(`The job requires ${requiredExpYears} years of experience, but your profile shows ~${userExperienceYears.toFixed(1)} years. Emphasize project complexity and leadership in your resumes.`);
    }
    if (projects.length === 0) {
      recommendations.push('Create projects in your profile to showcase hands-on application of technical concepts.');
    }
    if (certifications.length === 0 && missingSkills.length > 0) {
      recommendations.push('Consider pursuing certifications in high-demand missing skills to boost credentials.');
    }
    if (profile.personal?.summary?.length < 50) {
      recommendations.push('Flesh out your Professional Summary to highlight core competencies and target career alignment.');
    }
    if (recommendations.length === 0) {
      recommendations.push('Your profile matches this job description exceptionally well! Ready to generate your resume.');
    }

    // Save match result
    job.matchResult = {
      atsScore,
      matchingSkills,
      missingSkills,
      recommendations
    };

    await job.save();

    res.json({
      success: true,
      data: job.matchResult
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  deleteJob,
  matchProfile
};
