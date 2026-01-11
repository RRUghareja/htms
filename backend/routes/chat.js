const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');
const { ensureCompanyAccess } = require('../middleware/companyIsolation');

router.get('/conversations', authenticate, ensureCompanyAccess, chatController.getConversations);
router.get('/conversations/:id/messages', authenticate, ensureCompanyAccess, chatController.getMessages);
router.post('/messages', authenticate, ensureCompanyAccess, chatController.sendMessage);
router.put('/messages/:id/read', authenticate, ensureCompanyAccess, chatController.markAsRead);

module.exports = router;

