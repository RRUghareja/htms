const express = require('express');
const router = express.Router();
const meetingsController = require('../controllers/meetingsController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/', authenticate, ensureCompanyAccess, meetingsController.getAll);
router.get('/my-meetings', authenticate, ensureCompanyAccess, meetingsController.getMyMeetings);
router.get('/:id', authenticate, ensureCompanyAccess, meetingsController.getById);
router.post('/', authenticate, ensureCompanyAccess, meetingsController.create);
router.put('/:id', authenticate, ensureCompanyAccess, meetingsController.update);
router.put('/:id/start', authenticate, ensureCompanyAccess, meetingsController.start);
router.put('/:id/end', authenticate, ensureCompanyAccess, meetingsController.end);
router.post('/:id/participants', authenticate, ensureCompanyAccess, meetingsController.addParticipants);
router.get('/:id/summary', authenticate, ensureCompanyAccess, meetingsController.getSummary);

module.exports = router;

