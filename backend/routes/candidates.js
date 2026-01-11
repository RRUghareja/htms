const express = require('express');
const router = express.Router();
const multer = require('multer');
const candidatesController = require('../controllers/candidatesController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

const upload = multer({
  dest: 'uploads/resumes/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

router.get('/', authenticate, ensureCompanyAccess, candidatesController.getAll);
router.get('/:id', authenticate, ensureCompanyAccess, candidatesController.getById);
router.post('/', authenticate, ensureCompanyAccess, candidatesController.create);
router.post('/:id/upload-resume', authenticate, ensureCompanyAccess, upload.single('resume'), candidatesController.uploadResume);
router.put('/:id', authenticate, ensureCompanyAccess, candidatesController.update);
router.put('/:id/status', authenticate, ensureCompanyAccess, candidatesController.updateStatus);
router.delete('/:id', authenticate, ensureCompanyAccess, candidatesController.delete);

module.exports = router;

