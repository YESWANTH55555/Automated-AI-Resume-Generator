const Profile = require('../models/Profile');
const Education = require('../models/Education');
const Project = require('../models/Project');
const Experience = require('../models/Experience');
const Internship = require('../models/Internship');
const Certification = require('../models/Certification');
const Achievement = require('../models/Achievement');

// Helper to consolidate entire user profile
const getFullProfileData = async (userId) => {
  let profile = await Profile.findOne({ user: userId });
  if (!profile) {
    // Create empty profile if none exists
    profile = await Profile.create({
      user: userId,
      personal: {},
      skills: { languages: [], frontend: [], backend: [], database: [], tools: [], softSkills: [] }
    });
  }

  const education = await Education.find({ user: userId }).sort({ startDate: -1 });
  const projects = await Project.find({ user: userId }).sort({ startDate: -1 });
  const experience = await Experience.find({ user: userId }).sort({ startDate: -1 });
  const internships = await Internship.find({ user: userId }).sort({ startDate: -1 });
  const certifications = await Certification.find({ user: userId }).sort({ issueDate: -1 });
  const achievements = await Achievement.find({ user: userId }).sort({ date: -1 });

  return {
    _id: profile._id,
    user: profile.user,
    personal: profile.personal,
    skills: profile.skills,
    education,
    projects,
    experience,
    internships,
    certifications,
    achievements,
  };
};

// @desc    Get full user profile details (Consolidated)
// @route   GET /api/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const fullProfile = await getFullProfileData(req.user._id);
    res.json({ success: true, data: fullProfile });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile (personal details and skills)
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { personal, skills } = req.body;
    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = new Profile({ user: req.user._id });
    }

    if (personal) profile.personal = { ...profile.personal, ...personal };
    if (skills) profile.skills = { ...profile.skills, ...skills };

    await profile.save();

    const fullProfile = await getFullProfileData(req.user._id);
    res.json({ success: true, message: 'Profile updated successfully', data: fullProfile });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EDUCATION CRUD
// ==========================================
const getEducation = async (req, res, next) => {
  try {
    const data = await Education.find({ user: req.user._id }).sort({ startDate: -1 });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

const createEducation = async (req, res, next) => {
  try {
    const edu = await Education.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: edu });
  } catch (error) { next(error); }
};

const updateEducation = async (req, res, next) => {
  try {
    const edu = await Education.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!edu) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: edu });
  } catch (error) { next(error); }
};

const deleteEducation = async (req, res, next) => {
  try {
    const edu = await Education.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!edu) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Education record deleted successfully' });
  } catch (error) { next(error); }
};

// ==========================================
// PROJECTS CRUD
// ==========================================
const getProjects = async (req, res, next) => {
  try {
    const data = await Project.find({ user: req.user._id }).sort({ startDate: -1 });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

const createProject = async (req, res, next) => {
  try {
    const proj = await Project.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: proj });
  } catch (error) { next(error); }
};

const updateProject = async (req, res, next) => {
  try {
    const proj = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!proj) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: proj });
  } catch (error) { next(error); }
};

const deleteProject = async (req, res, next) => {
  try {
    const proj = await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!proj) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) { next(error); }
};

// ==========================================
// EXPERIENCE CRUD
// ==========================================
const getExperience = async (req, res, next) => {
  try {
    const data = await Experience.find({ user: req.user._id }).sort({ startDate: -1 });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

const createExperience = async (req, res, next) => {
  try {
    const exp = await Experience.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: exp });
  } catch (error) { next(error); }
};

const updateExperience = async (req, res, next) => {
  try {
    const exp = await Experience.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!exp) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: exp });
  } catch (error) { next(error); }
};

const deleteExperience = async (req, res, next) => {
  try {
    const exp = await Experience.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!exp) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Experience record deleted successfully' });
  } catch (error) { next(error); }
};

// ==========================================
// INTERNSHIPS CRUD
// ==========================================
const getInternships = async (req, res, next) => {
  try {
    const data = await Internship.find({ user: req.user._id }).sort({ startDate: -1 });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

const createInternship = async (req, res, next) => {
  try {
    const intern = await Internship.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: intern });
  } catch (error) { next(error); }
};

const updateInternship = async (req, res, next) => {
  try {
    const intern = await Internship.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!intern) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: intern });
  } catch (error) { next(error); }
};

const deleteInternship = async (req, res, next) => {
  try {
    const intern = await Internship.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!intern) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Internship record deleted successfully' });
  } catch (error) { next(error); }
};

// ==========================================
// CERTIFICATIONS CRUD
// ==========================================
const getCertifications = async (req, res, next) => {
  try {
    const data = await Certification.find({ user: req.user._id }).sort({ issueDate: -1 });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

const createCertification = async (req, res, next) => {
  try {
    const cert = await Certification.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: cert });
  } catch (error) { next(error); }
};

const updateCertification = async (req, res, next) => {
  try {
    const cert = await Certification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!cert) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: cert });
  } catch (error) { next(error); }
};

const deleteCertification = async (req, res, next) => {
  try {
    const cert = await Certification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!cert) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Certification deleted successfully' });
  } catch (error) { next(error); }
};

// ==========================================
// ACHIEVEMENTS CRUD
// ==========================================
const getAchievements = async (req, res, next) => {
  try {
    const data = await Achievement.find({ user: req.user._id }).sort({ date: -1 });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

const createAchievement = async (req, res, next) => {
  try {
    const ach = await Achievement.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: ach });
  } catch (error) { next(error); }
};

const updateAchievement = async (req, res, next) => {
  try {
    const ach = await Achievement.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!ach) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: ach });
  } catch (error) { next(error); }
};

const deleteAchievement = async (req, res, next) => {
  try {
    const ach = await Achievement.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!ach) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Achievement deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = {
  getProfile,
  updateProfile,
  // Education
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  // Projects
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  // Experience
  getExperience,
  createExperience,
  updateExperience,
  deleteExperience,
  // Internships
  getInternships,
  createInternship,
  updateInternship,
  deleteInternship,
  // Certifications
  getCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
  // Achievements
  getAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
};
