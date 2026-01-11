const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const { authenticate, requireRole, requirePermission } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/', authenticate, ensureCompanyAccess, usersController.getAll);
router.get('/:id', authenticate, ensureCompanyAccess, usersController.getById);
router.post('/', authenticate, ensureCompanyAccess, requireRole('HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'), usersController.create);
router.put('/:id', authenticate, ensureCompanyAccess, usersController.update);
router.delete('/:id', authenticate, ensureCompanyAccess, requireRole('HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'), usersController.delete);
router.put('/:id/roles', authenticate, ensureCompanyAccess, requireRole('HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'), usersController.updateRoles);

module.exports = router;

