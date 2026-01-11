const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.post('/check-in', authenticate, ensureCompanyAccess, attendanceController.checkIn);
router.post('/check-out', authenticate, ensureCompanyAccess, attendanceController.checkOut);
router.get('/', authenticate, ensureCompanyAccess, attendanceController.getAll);
router.get('/my-attendance', authenticate, ensureCompanyAccess, attendanceController.getMyAttendance);
router.get('/:id', authenticate, ensureCompanyAccess, attendanceController.getById);

module.exports = router;

