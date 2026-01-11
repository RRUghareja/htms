const db = require('../models');

class RulesEngine {
  /**
   * Get rule value for a company
   * Priority: Company Rule > Global Rule > Default
   */
  async getRule(companyId, ruleKey, defaultValue = null) {
    try {
      // First check company-specific rule
      const companyRule = await db.CompanyRule.findOne({
        where: {
          company_id: companyId,
          key: ruleKey,
          is_active: true
        }
      });

      if (companyRule && companyRule.override_global) {
        return companyRule.value;
      }

      // Check global rule
      const globalRule = await db.GlobalRule.findOne({
        where: {
          key: ruleKey,
          is_active: true
        }
      });

      if (globalRule) {
        return globalRule.value;
      }

      // Return company rule if exists (even if not overriding)
      if (companyRule) {
        return companyRule.value;
      }

      return defaultValue;
    } catch (error) {
      console.error('Error getting rule:', error);
      return defaultValue;
    }
  }

  /**
   * Set company rule
   */
  async setCompanyRule(companyId, ruleKey, value, type, category, overrideGlobal = false, createdBy = null) {
    const [rule, created] = await db.CompanyRule.findOrCreate({
      where: {
        company_id: companyId,
        key: ruleKey
      },
      defaults: {
        company_id: companyId,
        key: ruleKey,
        name: ruleKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        value,
        type,
        category,
        override_global: overrideGlobal,
        created_by: createdBy
      }
    });

    if (!created) {
      rule.value = value;
      rule.override_global = overrideGlobal;
      await rule.save();
    }

    return rule;
  }

  /**
   * Set global rule
   */
  async setGlobalRule(ruleKey, value, type, category, name, description = null, createdBy = null) {
    const [rule, created] = await db.GlobalRule.findOrCreate({
      where: { key: ruleKey },
      defaults: {
        key: ruleKey,
        name,
        description,
        value,
        type,
        category,
        created_by: createdBy
      }
    });

    if (!created) {
      rule.value = value;
      rule.name = name;
      rule.description = description;
      await rule.save();
    }

    return rule;
  }

  /**
   * Get all rules for a company (merged view)
   */
  async getAllRules(companyId) {
    const globalRules = await db.GlobalRule.findAll({
      where: { is_active: true }
    });

    const companyRules = await db.CompanyRule.findAll({
      where: {
        company_id: companyId,
        is_active: true
      }
    });

    const rulesMap = new Map();

    // Add global rules
    globalRules.forEach(rule => {
      rulesMap.set(rule.key, {
        key: rule.key,
        name: rule.name,
        value: rule.value,
        type: rule.type,
        category: rule.category,
        source: 'global',
        override: false
      });
    });

    // Override with company rules
    companyRules.forEach(rule => {
      rulesMap.set(rule.key, {
        key: rule.key,
        name: rule.name,
        value: rule.value,
        type: rule.type,
        category: rule.category,
        source: rule.override_global ? 'company_override' : 'company',
        override: rule.override_global
      });
    });

    return Array.from(rulesMap.values());
  }

  /**
   * Evaluate rule-based conditions
   */
  async evaluateCondition(companyId, condition) {
    const ruleValue = await this.getRule(companyId, condition.key);
    
    switch (condition.operator) {
      case 'equals':
        return ruleValue === condition.value;
      case 'greater_than':
        return ruleValue > condition.value;
      case 'less_than':
        return ruleValue < condition.value;
      case 'contains':
        return Array.isArray(ruleValue) && ruleValue.includes(condition.value);
      default:
        return false;
    }
  }
}

module.exports = new RulesEngine();

