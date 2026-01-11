const db = require('../models');
const { Op } = require('sequelize');
const automationService = require('../services/automationService');

const leavesController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, user_id, status, type } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (user_id) where.user_id = user_id;
      if (status) where.status = status;
      if (type) where.type = type;

      const { count, rows: leaves } = await db.Leave.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email', 'employee_id']
          },
          {
            model: db.User,
            as: 'approver',
            attributes: ['id', 'first_name', 'last_name', 'email'],
            required: false
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          leaves,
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
        message: 'Failed to fetch leaves',
        error: error.message
      });
    }
  },

  async getMyLeaves(req, res) {
    try {
      const leaves = await db.Leave.findAll({
        where: {
          company_id: req.companyId,
          user_id: req.user.id
        },
        include: [
          {
            model: db.User,
            as: 'approver',
            attributes: ['id', 'first_name', 'last_name', 'email'],
            required: false
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: { leaves }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch leaves',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const leave = await db.Leave.findOne({
        where: { id, company_id: req.companyId },
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email']
          },
          {
            model: db.User,
            as: 'approver',
            attributes: ['id', 'first_name', 'last_name', 'email'],
            required: false
          }
        ]
      });

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found'
        });
      }

      res.json({
        success: true,
        data: { leave }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch leave',
        error: error.message
      });
    }
  },

  async create(req, res) {
    try {
      const { type, start_date, end_date, days, reason } = req.body;

      // Calculate days if not provided
      let leaveDays = days;
      if (!leaveDays) {
        const start = new Date(start_date);
        const end = new Date(end_date);
        const diffTime = Math.abs(end - start);
        leaveDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      }

      const leave = await db.Leave.create({
        company_id: req.companyId,
        user_id: req.user.id,
        type,
        start_date,
        end_date,
        days: leaveDays,
        reason,
        status: 'pending'
      });

      // Trigger automation
      await automationService.triggerLeaveApproval(req.companyId, leave.id, 'pending');

      res.status(201).json({
        success: true,
        data: { leave }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create leave request',
        error: error.message
      });
    }
  },

  async approve(req, res) {
    try {
      const { id } = req.params;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isHR) {
        return res.status(403).json({
          success: false,
          message: 'Only HR/Admin can approve leaves'
        });
      }

      const leave = await db.Leave.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found'
        });
      }

      if (leave.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: `Leave request is already ${leave.status}`
        });
      }

      leave.status = 'approved';
      leave.approved_by = req.user.id;
      leave.approved_at = new Date();
      await leave.save();

      // Trigger automation
      await automationService.triggerLeaveApproval(req.companyId, leave.id, 'approved');

      res.json({
        success: true,
        data: { leave }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to approve leave',
        error: error.message
      });
    }
  },

  async reject(req, res) {
    try {
      const { id } = req.params;
      const { rejection_reason } = req.body;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isHR) {
        return res.status(403).json({
          success: false,
          message: 'Only HR/Admin can reject leaves'
        });
      }

      const leave = await db.Leave.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found'
        });
      }

      if (leave.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: `Leave request is already ${leave.status}`
        });
      }

      leave.status = 'rejected';
      leave.approved_by = req.user.id;
      leave.approved_at = new Date();
      leave.rejection_reason = rejection_reason;
      await leave.save();

      // Trigger automation
      await automationService.triggerLeaveApproval(req.companyId, leave.id, 'rejected');

      res.json({
        success: true,
        data: { leave }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to reject leave',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { type, start_date, end_date, days, reason } = req.body;

      const leave = await db.Leave.findOne({
        where: { id, company_id: req.companyId, user_id: req.user.id }
      });

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found'
        });
      }

      if (leave.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Can only update pending leave requests'
        });
      }

      if (type) leave.type = type;
      if (start_date) leave.start_date = start_date;
      if (end_date) leave.end_date = end_date;
      if (days) leave.days = days;
      if (reason) leave.reason = reason;

      await leave.save();

      res.json({
        success: true,
        data: { leave }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update leave',
        error: error.message
      });
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const leave = await db.Leave.findOne({
        where: { id, company_id: req.companyId, user_id: req.user.id }
      });

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found'
        });
      }

      if (leave.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Can only delete pending leave requests'
        });
      }

      await leave.destroy();

      res.json({
        success: true,
        message: 'Leave request deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete leave',
        error: error.message
      });
    }
  }
};

module.exports = leavesController;

