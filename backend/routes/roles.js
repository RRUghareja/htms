const express = require('express');
const router = express.Router();
const rolesController = require('../controllers/rolesController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', authenticate, rolesController.getAll);
router.get('/:id', authenticate, rolesController.getById);
router.get('/:id/permissions', authenticate, rolesController.getPermissions);
router.post('/', authenticate, requireRole('SUPER_ADMIN'), rolesController.create);
router.put('/:id', authenticate, requireRole('SUPER_ADMIN'), rolesController.update);
router.put('/:id/permissions', authenticate, requireRole('SUPER_ADMIN'), rolesController.updatePermissions);

module.exports = router;

