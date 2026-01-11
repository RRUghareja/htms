const db = require('../models');
const { Op } = require('sequelize');

const usersController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, search, department, is_active } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (search) {
        where[Op.or] = [
          { first_name: { [Op.iLike]: `%${search}%` } },
          { last_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { employee_id: { [Op.iLike]: `%${search}%` } }
        ];
      }
      if (department) {
        where.department = department;
      }
      if (is_active !== undefined) {
        where.is_active = is_active === 'true';
      }

      const { count, rows: users } = await db.User.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.Role,
            as: 'roles',
            through: { attributes: [] }
          }
        ],
        attributes: { exclude: ['password', 'refresh_token'] },
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          users,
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
        message: 'Failed to fetch users',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      // Users can view their own profile, or HR/Admin can view any
      const isOwnProfile = id === req.user.id;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isOwnProfile && !isHR) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const user = await db.User.findOne({
        where: { id, company_id: req.companyId },
        include: [
          {
            model: db.Company,
            as: 'company'
          },
          {
            model: db.Role,
            as: 'roles',
            through: { attributes: [] },
            include: [
              {
                model: db.Permission,
                as: 'permissions',
                through: { attributes: [] }
              }
            ]
          }
        ],
        attributes: { exclude: ['password', 'refresh_token'] }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user',
        error: error.message
      });
    }
  },

  async create(req, res) {
    try {
      const {
        email,
        password,
        first_name,
        last_name,
        phone,
        employee_id,
        department,
        designation,
        joining_date,
        role_ids
      } = req.body;

      // Check if user exists
      const existingUser = await db.User.findOne({
        where: { email, company_id: req.companyId }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists'
        });
      }

      const user = await db.User.create({
        company_id: req.companyId,
        email,
        password,
        first_name,
        last_name,
        phone,
        employee_id,
        department,
        designation,
        joining_date
      });

      // Assign roles
      if (role_ids && role_ids.length > 0) {
        const roles = await db.Role.findAll({
          where: { id: role_ids }
        });
        await user.setRoles(roles);
      } else {
        // Default to EMPLOYEE role
        const employeeRole = await db.Role.findOne({ where: { code: 'EMPLOYEE' } });
        if (employeeRole) {
          await user.addRole(employeeRole);
        }
      }

      // Trigger onboarding workflow
      const automationService = require('../services/automationService');
      await automationService.triggerOnboarding(req.companyId, user.id);

      const createdUser = await db.User.findByPk(user.id, {
        include: [
          {
            model: db.Role,
            as: 'roles',
            through: { attributes: [] }
          }
        ],
        attributes: { exclude: ['password', 'refresh_token'] }
      });

      res.status(201).json({
        success: true,
        data: { user: createdUser }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create user',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;

      // Users can update their own profile (limited fields), or HR/Admin can update any
      const isOwnProfile = id === req.user.id;
      const isHR = req.user.roles.some(r => ['HR', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(r.code));

      if (!isOwnProfile && !isHR) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const user = await db.User.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const allowedFields = isOwnProfile
        ? ['first_name', 'last_name', 'phone', 'avatar']
        : ['first_name', 'last_name', 'phone', 'employee_id', 'department', 'designation', 'joining_date', 'is_active'];

      allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
          user[field] = req.body[field];
        }
      });

      await user.save();

      const updatedUser = await db.User.findByPk(user.id, {
        include: [
          {
            model: db.Role,
            as: 'roles',
            through: { attributes: [] }
          }
        ],
        attributes: { exclude: ['password', 'refresh_token'] }
      });

      res.json({
        success: true,
        data: { user: updatedUser }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update user',
        error: error.message
      });
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      if (id === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete your own account'
        });
      }

      const user = await db.User.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      await user.destroy();

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete user',
        error: error.message
      });
    }
  },

  async updateRoles(req, res) {
    try {
      const { id } = req.params;
      const { role_ids } = req.body;

      const user = await db.User.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const roles = await db.Role.findAll({
        where: { id: role_ids }
      });

      await user.setRoles(roles);

      const updatedUser = await db.User.findByPk(user.id, {
        include: [
          {
            model: db.Role,
            as: 'roles',
            through: { attributes: [] }
          }
        ],
        attributes: { exclude: ['password', 'refresh_token'] }
      });

      res.json({
        success: true,
        data: { user: updatedUser }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update roles',
        error: error.message
      });
    }
  }
};

module.exports = usersController;

