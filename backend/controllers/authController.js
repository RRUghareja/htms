const db = require('../models');
const { validationResult } = require('express-validator');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');

const authController = {
  async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { email, password, first_name, last_name, company_name, company_domain, phone } = req.body;

      // Check if company exists
      let company = await db.Company.findOne({ where: { domain: company_domain } });
      
      if (!company) {
        // Create new company
        company = await db.Company.create({
          name: company_name,
          domain: company_domain,
          email,
          phone,
          subscription_plan: 'free'
        });
      }

      // Check if user exists
      const existingUser = await db.User.findOne({ where: { email, company_id: company.id } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists in this company'
        });
      }

      // Create user
      const user = await db.User.create({
        company_id: company.id,
        email,
        password,
        first_name,
        last_name,
        phone
      });

      // Assign default role (EMPLOYEE)
      const employeeRole = await db.Role.findOne({ where: { code: 'EMPLOYEE' } });
      if (employeeRole) {
        await user.addRole(employeeRole);
      }

      // Generate tokens
      const roles = await user.getRoles({ include: [{ model: db.Permission, as: 'permissions' }] });
      const accessToken = generateAccessToken(user.id, user.company_id, roles);
      const refreshToken = generateRefreshToken(user.id);

      // Save refresh token
      user.refresh_token = refreshToken;
      await user.save();

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            company: {
              id: company.id,
              name: company.name
            },
            roles: roles.map(r => ({ id: r.id, name: r.name, code: r.code }))
          },
          accessToken,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Registration Error:', error);
      res.status(500).json({
        success: false,
        message: 'Registration failed',
        error: error.message
      });
    }
  },

  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { email, password } = req.body;

      const user = await db.User.findOne({
        where: { email, is_active: true },
        include: [
          {
            model: db.Company,
            as: 'company',
            where: { is_active: true },
            required: true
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
        ]
      });

      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Update last login
      user.last_login = new Date();
      await user.save();

      // Generate tokens
      const accessToken = generateAccessToken(user.id, user.company_id, user.roles);
      const refreshToken = generateRefreshToken(user.id);

      // Save refresh token
      user.refresh_token = refreshToken;
      await user.save();

      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            company: {
              id: user.company.id,
              name: user.company.name
            },
            roles: user.roles.map(r => ({ id: r.id, name: r.name, code: r.code }))
          },
          accessToken,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Login Error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: error.message
      });
    }
  },

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token required'
        });
      }

      const decoded = verifyRefreshToken(refreshToken);
      const user = await db.User.findOne({
        where: { id: decoded.userId, refresh_token: refreshToken, is_active: true },
        include: [
          {
            model: db.Company,
            as: 'company',
            where: { is_active: true },
            required: true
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
        ]
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid refresh token'
        });
      }

      const accessToken = generateAccessToken(user.id, user.company_id, user.roles);

      res.json({
        success: true,
        data: { accessToken }
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token'
      });
    }
  },

  async logout(req, res) {
    try {
      req.user.refresh_token = null;
      await req.user.save();

      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Logout failed'
      });
    }
  },

  async getMe(req, res) {
    try {
      const user = await db.User.findOne({
        where: { id: req.user.id },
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

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user data'
      });
    }
  }
};

module.exports = authController;

