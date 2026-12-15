const express = require('express');
const router = express.Router();
const resumeController = require('../controllers/resumeController');
const protect = require('../middleware/authMiddleware').protect;

// Protect all routes
router.use(protect);

// Routes
router.route('/')
  .get(resumeController.getResumes);

router.post('/generate', resumeController.generateResume);

router.route('/:id')
  .get(resumeController.getResumeById)
  .put(resumeController.updateResume)
  .delete(resumeController.deleteResume);

router.post('/:id/export/pdf', resumeController.exportPDF);
router.get('/:id/export/docx', resumeController.exportDOCX);

module.exports = router;
