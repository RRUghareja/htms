const db = require('../models');

const companiesController = {
  async getAll(req, res) {
    try {
      const companies = await db.Company.findAll({
        where: { is_active: true },
        attributes: { exclude: ['settings'] }
      });

      res.json({
        success: true,
        data: { companies }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch companies',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      
      // Check access
      if (id !== req.companyId) {
        const isSuperAdmin = req.user.roles.some(r => r.code === 'SUPER_ADMIN');
        if (!isSuperAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Access denied'
          });
        }
      }

      const company = await db.Company.findByPk(id);

      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }

      res.json({
        success: true,
        data: { company }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch company',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      
      // Check access
      if (id !== req.companyId) {
        const isSuperAdmin = req.user.roles.some(r => r.code === 'SUPER_ADMIN');
        if (!isSuperAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Access denied'
          });
        }
      }

      const company = await db.Company.findByPk(id);
      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }

      const { name, email, phone, address, logo, subscription_plan } = req.body;
      
      if (name) company.name = name;
      if (email) company.email = email;
      if (phone) company.phone = phone;
      if (address) company.address = address;
      if (logo) company.logo = logo;
      if (subscription_plan) company.subscription_plan = subscription_plan;

      await company.save();

      res.json({
        success: true,
        data: { company }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update company',
        error: error.message
      });
    }
  },

  async getSettings(req, res) {
    try {
      const { id } = req.params;
      
      if (id !== req.companyId) {
        const isSuperAdmin = req.user.roles.some(r => r.code === 'SUPER_ADMIN');
        if (!isSuperAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Access denied'
          });
        }
      }

      const company = await db.Company.findByPk(id, {
        attributes: ['id', 'settings']
      });

      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }

      res.json({
        success: true,
        data: { settings: company.settings || {} }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch settings',
        error: error.message
      });
    }
  },

  async updateSettings(req, res) {
    try {
      const { id } = req.params;
      
      if (id !== req.companyId) {
        const isSuperAdmin = req.user.roles.some(r => r.code === 'SUPER_ADMIN');
        if (!isSuperAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Access denied'
          });
        }
      }

      const company = await db.Company.findByPk(id);
      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }

      company.settings = { ...company.settings, ...req.body };
      await company.save();

      res.json({
        success: true,
        data: { settings: company.settings }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update settings',
        error: error.message
      });
    }
  }
};

module.exports = companiesController;

