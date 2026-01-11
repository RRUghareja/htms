const db = require('../models');
const { Op } = require('sequelize');
const automationService = require('../services/automationService');

const payrollController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, user_id, month, year, status } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (user_id) where.user_id = user_id;
      if (month) where.month = month;
      if (year) where.year = year;
      if (status) where.status = status;

      const { count, rows: payrolls } = await db.Payroll.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email', 'employee_id']
          }
        ],
        order: [['year', 'DESC'], ['month', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          payrolls,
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
        message: 'Failed to fetch payrolls',
        error: error.message
      });
    }
  },

  async getMyPayrolls(req, res) {
    try {
      const payrolls = await db.Payroll.findAll({
        where: {
          company_id: req.companyId,
          user_id: req.user.id
        },
        order: [['year', 'DESC'], ['month', 'DESC']]
      });

      res.json({
        success: true,
        data: { payrolls }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payrolls',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const payroll = await db.Payroll.findOne({
        where: { id, company_id: req.companyId },
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email', 'employee_id']
          }
        ]
      });

      if (!payroll) {
        return res.status(404).json({
          success: false,
          message: 'Payroll not found'
        });
      }

      // Check access - user can view own payroll, HR can view any
      const isOwnPayroll = payroll.user_id === req.user.id;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isOwnPayroll && !isHR) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      res.json({
        success: true,
        data: { payroll }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payroll',
        error: error.message
      });
    }
  },

  async create(req, res) {
    try {
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isHR) {
        return res.status(403).json({
          success: false,
          message: 'Only HR/Admin can create payroll'
        });
      }

      const {
        user_id,
        month,
        year,
        base_salary,
        allowances,
        deductions
      } = req.body;

      // Check if payroll already exists
      const existing = await db.Payroll.findOne({
        where: {
          company_id: req.companyId,
          user_id,
          month,
          year
        }
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Payroll for this month already exists'
        });
      }

      // Calculate totals
      const totalAllowances = Object.values(allowances || {}).reduce((sum, val) => sum + parseFloat(val || 0), 0);
      const totalDeductions = Object.values(deductions || {}).reduce((sum, val) => sum + parseFloat(val || 0), 0);
      const grossSalary = parseFloat(base_salary) + totalAllowances;
      const netSalary = grossSalary - totalDeductions;

      const payroll = await db.Payroll.create({
        company_id: req.companyId,
        user_id,
        month,
        year,
        base_salary: parseFloat(base_salary),
        allowances: allowances || {},
        deductions: deductions || {},
        gross_salary: grossSalary,
        net_salary: netSalary,
        status: 'draft'
      });

      // Trigger automation
      await automationService.triggerPayrollProcessing(req.companyId, payroll.id);

      res.status(201).json({
        success: true,
        data: { payroll }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create payroll',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isHR) {
        return res.status(403).json({
          success: false,
          message: 'Only HR/Admin can update payroll'
        });
      }

      const payroll = await db.Payroll.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!payroll) {
        return res.status(404).json({
          success: false,
          message: 'Payroll not found'
        });
      }

      if (payroll.status === 'paid') {
        return res.status(400).json({
          success: false,
          message: 'Cannot update paid payroll'
        });
      }

      const { base_salary, allowances, deductions } = req.body;

      if (base_salary) payroll.base_salary = parseFloat(base_salary);
      if (allowances) payroll.allowances = allowances;
      if (deductions) payroll.deductions = deductions;

      // Recalculate
      const totalAllowances = Object.values(payroll.allowances || {}).reduce((sum, val) => sum + parseFloat(val || 0), 0);
      const totalDeductions = Object.values(payroll.deductions || {}).reduce((sum, val) => sum + parseFloat(val || 0), 0);
      payroll.gross_salary = payroll.base_salary + totalAllowances;
      payroll.net_salary = payroll.gross_salary - totalDeductions;

      await payroll.save();

      res.json({
        success: true,
        data: { payroll }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update payroll',
        error: error.message
      });
    }
  },

  async process(req, res) {
    try {
      const { id } = req.params;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isHR) {
        return res.status(403).json({
          success: false,
          message: 'Only HR/Admin can process payroll'
        });
      }

      const payroll = await db.Payroll.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!payroll) {
        return res.status(404).json({
          success: false,
          message: 'Payroll not found'
        });
      }

      if (payroll.status === 'paid') {
        return res.status(400).json({
          success: false,
          message: 'Payroll already paid'
        });
      }

      payroll.status = 'processed';
      await payroll.save();

      res.json({
        success: true,
        data: { payroll }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to process payroll',
        error: error.message
      });
    }
  }
};

module.exports = payrollController;

