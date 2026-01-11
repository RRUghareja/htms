const rulesEngine = require('../services/rulesEngine');
const db = require('../models');

const rulesController = {
  async getRules(req, res) {
    try {
      const rules = await rulesEngine.getAllRules(req.companyId);
      res.json({
        success: true,
        data: { rules }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch rules',
        error: error.message
      });
    }
  },

  async getRule(req, res) {
    try {
      const { key } = req.params;
      const value = await rulesEngine.getRule(req.companyId, key);
      res.json({
        success: true,
        data: { key, value }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch rule',
        error: error.message
      });
    }
  },

  async setCompanyRule(req, res) {
    try {
      const { key, value, type, category, override_global } = req.body;

      const rule = await rulesEngine.setCompanyRule(
        req.companyId,
        key,
        value,
        type,
        category,
        override_global || false,
        req.user.id
      );

      res.json({
        success: true,
        data: { rule }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to set rule',
        error: error.message
      });
    }
  },

  async updateCompanyRule(req, res) {
    try {
      const { key } = req.params;
      const { value, override_global } = req.body;

      const rule = await db.CompanyRule.findOne({
        where: { company_id: req.companyId, key }
      });

      if (!rule) {
        return res.status(404).json({
          success: false,
          message: 'Rule not found'
        });
      }

      if (value !== undefined) rule.value = value;
      if (override_global !== undefined) rule.override_global = override_global;
      await rule.save();

      res.json({
        success: true,
        data: { rule }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update rule',
        error: error.message
      });
    }
  },

  async getAllGlobalRules(req, res) {
    try {
      const rules = await db.GlobalRule.findAll({
        where: { is_active: true },
        order: [['category', 'ASC'], ['key', 'ASC']]
      });

      res.json({
        success: true,
        data: { rules }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch global rules',
        error: error.message
      });
    }
  },

  async setGlobalRule(req, res) {
    try {
      const { key, value, type, category, name, description } = req.body;

      const rule = await rulesEngine.setGlobalRule(
        key,
        value,
        type,
        category,
        name,
        description,
        req.user.id
      );

      res.json({
        success: true,
        data: { rule }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to set global rule',
        error: error.message
      });
    }
  },

  async updateGlobalRule(req, res) {
    try {
      const { key } = req.params;
      const { value, name, description, is_active } = req.body;

      const rule = await db.GlobalRule.findOne({ where: { key } });

      if (!rule) {
        return res.status(404).json({
          success: false,
          message: 'Global rule not found'
        });
      }

      if (value !== undefined) rule.value = value;
      if (name !== undefined) rule.name = name;
      if (description !== undefined) rule.description = description;
      if (is_active !== undefined) rule.is_active = is_active;
      await rule.save();

      res.json({
        success: true,
        data: { rule }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update global rule',
        error: error.message
      });
    }
  }
};

module.exports = rulesController;

