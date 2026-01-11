const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.post('/chat', authenticate, ensureCompanyAccess, aiController.chat);
router.post('/meetings/:meetingId/summarize', authenticate, ensureCompanyAccess, aiController.summarizeMeeting);
router.get('/logs', authenticate, ensureCompanyAccess, aiController.getLogs);

module.exports = router;

