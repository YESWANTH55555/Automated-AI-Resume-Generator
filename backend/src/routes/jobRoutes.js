const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const protect = require('../middleware/authMiddleware').protect;
const upload = require('../middleware/fileUpload');

// Protect all routes
router.use(protect);

// Routes
router.route('/')
  .get(jobController.getJobs)
  .post(upload.single('file'), jobController.createJob);

router.route('/:id')
  .get(jobController.getJobById)
  .delete(jobController.deleteJob);

router.post('/:id/match', jobController.matchProfile);

module.exports = router;
