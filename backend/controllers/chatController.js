const db = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

const chatController = {
  async getConversations(req, res) {
    try {
      const userId = req.user.id;

      // Get all conversations where user is sender or receiver
      const messages = await db.Message.findAll({
        where: {
          company_id: req.companyId,
          [Op.or]: [
            { sender_id: userId },
            { receiver_id: userId }
          ]
        },
        include: [
          {
            model: db.User,
            as: 'sender',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'receiver',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      // Group by conversation
      const conversationsMap = new Map();

      messages.forEach(msg => {
        const otherUserId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
        const otherUser = msg.sender_id === userId ? msg.receiver : msg.sender;
        const conversationId = msg.conversation_id || `${Math.min(userId, otherUserId)}-${Math.max(userId, otherUserId)}`;

        if (!conversationsMap.has(conversationId)) {
          conversationsMap.set(conversationId, {
            id: conversationId,
            other_user: otherUser,
            last_message: msg,
            unread_count: 0
          });
        }

        const conv = conversationsMap.get(conversationId);
        if (msg.sender_id !== userId && !msg.is_read) {
          conv.unread_count++;
        }
      });

      const conversations = Array.from(conversationsMap.values());

      res.json({
        success: true,
        data: { conversations }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch conversations',
        error: error.message
      });
    }
  },

  async getMessages(req, res) {
    try {
      const { id: conversationId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const messages = await db.Message.findAll({
        where: {
          company_id: req.companyId,
          conversation_id: conversationId
        },
        include: [
          {
            model: db.User,
            as: 'sender',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: { messages: messages.reverse() }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch messages',
        error: error.message
      });
    }
  },

  async sendMessage(req, res) {
    try {
      const { receiver_id, content, message_type = 'text', file_url, conversation_id } = req.body;

      if (!receiver_id && !conversation_id) {
        return res.status(400).json({
          success: false,
          message: 'receiver_id or conversation_id required'
        });
      }

      let finalConversationId = conversation_id;
      if (!finalConversationId && receiver_id) {
        // Generate conversation ID
        const userIds = [req.user.id, receiver_id].sort();
        finalConversationId = `${userIds[0]}-${userIds[1]}`;
      }

      const message = await db.Message.create({
        company_id: req.companyId,
        sender_id: req.user.id,
        receiver_id,
        conversation_id: finalConversationId,
        message_type,
        content,
        file_url,
        is_read: false
      });

      const messageWithSender = await db.Message.findByPk(message.id, {
        include: [
          {
            model: db.User,
            as: 'sender',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          }
        ]
      });

      // Emit socket event
      if (global.io) {
        global.io.to(`user_${receiver_id}`).emit('new_message', {
          message: messageWithSender
        });
      }

      res.status(201).json({
        success: true,
        data: { message: messageWithSender }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to send message',
        error: error.message
      });
    }
  },

  async markAsRead(req, res) {
    try {
      const { id } = req.params;

      const message = await db.Message.findOne({
        where: {
          id,
          company_id: req.companyId,
          receiver_id: req.user.id
        }
      });

      if (!message) {
        return res.status(404).json({
          success: false,
          message: 'Message not found'
        });
      }

      message.is_read = true;
      message.read_at = new Date();
      await message.save();

      res.json({
        success: true,
        data: { message }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to mark message as read',
        error: error.message
      });
    }
  }
};

module.exports = chatController;

