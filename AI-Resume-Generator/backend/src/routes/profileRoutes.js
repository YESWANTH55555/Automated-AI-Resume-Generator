const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/profileController');

const router = express.Router();

// Apply protect middleware to all profile routes
router.use(protect);

// Global Profile (Personal & Skills)
router.route('/')
  .get(getProfile)
  .put(updateProfile);

// Education CRUD
router.route('/education')
  .get(getEducation)
  .post(createEducation);
router.route('/education/:id')
  .put(updateEducation)
  .delete(deleteEducation);

// Projects CRUD
router.route('/projects')
  .get(getProjects)
  .post(createProject);
router.route('/projects/:id')
  .put(updateProject)
  .delete(deleteProject);

// Experience CRUD
router.route('/experience')
  .get(getExperience)
  .post(createExperience);
router.route('/experience/:id')
  .put(updateExperience)
  .delete(deleteExperience);

// Internships CRUD
router.route('/internships')
  .get(getInternships)
  .post(createInternship);
router.route('/internships/:id')
  .put(updateInternship)
  .delete(deleteInternship);

// Certifications CRUD
router.route('/certifications')
  .get(getCertifications)
  .post(createCertification);
router.route('/certifications/:id')
  .put(updateCertification)
  .delete(deleteCertification);

// Achievements CRUD
router.route('/achievements')
  .get(getAchievements)
  .post(createAchievement);
router.route('/achievements/:id')
  .put(updateAchievement)
  .delete(deleteAchievement);

module.exports = router;
