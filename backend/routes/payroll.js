const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/', authenticate, ensureCompanyAccess, payrollController.getAll);
router.get('/my-payrolls', authenticate, ensureCompanyAccess, payrollController.getMyPayrolls);
router.get('/:id', authenticate, ensureCompanyAccess, payrollController.getById);
router.post('/', authenticate, ensureCompanyAccess, payrollController.create);
router.put('/:id', authenticate, ensureCompanyAccess, payrollController.update);
router.put('/:id/process', authenticate, ensureCompanyAccess, payrollController.process);

module.exports = router;

