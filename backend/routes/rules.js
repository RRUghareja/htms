const express = require('express');
const router = express.Router();
const rulesController = require('../controllers/rulesController');
const { authenticate, requireRole, requirePermission } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

// Get all rules for company
router.get('/', authenticate, ensureCompanyAccess, rulesController.getRules);

// Get specific rule
router.get('/:key', authenticate, ensureCompanyAccess, rulesController.getRule);

// Set company rule (requires COMPANY_ADMIN or SUPER_ADMIN)
router.post('/', authenticate, ensureCompanyAccess, requireRole('COMPANY_ADMIN', 'SUPER_ADMIN'), rulesController.setCompanyRule);

// Update company rule
router.put('/:key', authenticate, ensureCompanyAccess, requireRole('COMPANY_ADMIN', 'SUPER_ADMIN'), rulesController.updateCompanyRule);

// Global rules (SUPER_ADMIN only)
router.get('/global/all', authenticate, requireRole('SUPER_ADMIN'), rulesController.getAllGlobalRules);
router.post('/global', authenticate, requireRole('SUPER_ADMIN'), rulesController.setGlobalRule);
router.put('/global/:key', authenticate, requireRole('SUPER_ADMIN'), rulesController.updateGlobalRule);

module.exports = router;

