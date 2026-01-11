const express = require('express');
const router = express.Router();
const automationController = require('../controllers/automationController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.post('/trigger/:workflowName', authenticate, ensureCompanyAccess, automationController.triggerWorkflow);
router.get('/logs', authenticate, ensureCompanyAccess, automationController.getLogs);
router.get('/logs/:id', authenticate, ensureCompanyAccess, automationController.getLogById);

module.exports = router;

