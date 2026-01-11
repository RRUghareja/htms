const db = require('../models');
const { Op } = require('sequelize');

const notificationsController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, type, is_read } = req.query;
      const offset = (page - 1) * limit;

      const where = {
        company_id: req.companyId,
        user_id: req.user.id
      };
      if (type) where.type = type;
      if (is_read !== undefined) where.is_read = is_read === 'true';

      const { count, rows: notifications } = await db.Notification.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          notifications,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(count / limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch notifications',
        error: error.message
      });
    }
  },

  async getUnread(req, res) {
    try {
      const notifications = await db.Notification.findAll({
        where: {
          company_id: req.companyId,
          user_id: req.user.id,
          is_read: false
        },
        order: [['created_at', 'DESC']],
        limit: 50
      });

      res.json({
        success: true,
        data: { notifications, count: notifications.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch unread notifications',
        error: error.message
      });
    }
  },

  async markAsRead(req, res) {
    try {
      const { id } = req.params;

      const notification = await db.Notification.findOne({
        where: {
          id,
          company_id: req.companyId,
          user_id: req.user.id
        }
      });

      if (!notification) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found'
        });
      }

      notification.is_read = true;
      notification.read_at = new Date();
      await notification.save();

      res.json({
        success: true,
        data: { notification }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to mark notification as read',
        error: error.message
      });
    }
  },

  async markAllAsRead(req, res) {
    try {
      await db.Notification.update(
        {
          is_read: true,
          read_at: new Date()
        },
        {
          where: {
            company_id: req.companyId,
            user_id: req.user.id,
            is_read: false
          }
        }
      );

      res.json({
        success: true,
        message: 'All notifications marked as read'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to mark all as read',
        error: error.message
      });
    }
  }
};

module.exports = notificationsController;

