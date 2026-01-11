const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/', authenticate, ensureCompanyAccess, notificationsController.getAll);
router.get('/unread', authenticate, ensureCompanyAccess, notificationsController.getUnread);
router.put('/:id/read', authenticate, ensureCompanyAccess, notificationsController.markAsRead);
router.put('/read-all', authenticate, ensureCompanyAccess, notificationsController.markAllAsRead);

module.exports = router;

