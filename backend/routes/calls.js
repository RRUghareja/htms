const express = require('express');
const router = express.Router();
const callsController = require('../controllers/callsController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/', authenticate, ensureCompanyAccess, callsController.getAll);
router.get('/my-calls', authenticate, ensureCompanyAccess, callsController.getMyCalls);
router.get('/:id', authenticate, ensureCompanyAccess, callsController.getById);
router.post('/initiate', authenticate, ensureCompanyAccess, callsController.initiate);
router.put('/:id/end', authenticate, ensureCompanyAccess, callsController.endCall);

module.exports = router;

