const express = require('express');
const router = express.Router();
const leavesController = require('../controllers/leavesController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/', authenticate, ensureCompanyAccess, leavesController.getAll);
router.get('/my-leaves', authenticate, ensureCompanyAccess, leavesController.getMyLeaves);
router.get('/:id', authenticate, ensureCompanyAccess, leavesController.getById);
router.post('/', authenticate, ensureCompanyAccess, leavesController.create);
router.put('/:id/approve', authenticate, ensureCompanyAccess, leavesController.approve);
router.put('/:id/reject', authenticate, ensureCompanyAccess, leavesController.reject);
router.put('/:id', authenticate, ensureCompanyAccess, leavesController.update);
router.delete('/:id', authenticate, ensureCompanyAccess, leavesController.delete);

module.exports = router;

