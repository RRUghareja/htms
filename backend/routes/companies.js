const express = require('express');
const router = express.Router();
const companiesController = require('../controllers/companiesController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', authenticate, requireRole('SUPER_ADMIN'), companiesController.getAll);
router.get('/:id', authenticate, companiesController.getById);
router.put('/:id', authenticate, requireRole('COMPANY_ADMIN', 'SUPER_ADMIN'), companiesController.update);
router.get('/:id/settings', authenticate, companiesController.getSettings);
router.put('/:id/settings', authenticate, requireRole('COMPANY_ADMIN', 'SUPER_ADMIN'), companiesController.updateSettings);

module.exports = router;

