const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const CompanyRule = sequelize.define('CompanyRule', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    company_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'companies',
        key: 'id'
      }
    },
    global_rule_id: {
      type: DataTypes.UUID,
      references: {
        model: 'global_rules',
        key: 'id'
      }
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    value: {
      type: DataTypes.JSONB,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('string', 'number', 'boolean', 'object', 'array'),
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    override_global: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    created_by: {
      type: DataTypes.UUID
    }
  }, {
    tableName: 'company_rules',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['key'] },
      { fields: ['category'] },
      { fields: ['is_active'] },
      { unique: true, fields: ['company_id', 'key'] }
    ]
  });

  CompanyRule.associate = (models) => {
    CompanyRule.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    CompanyRule.belongsTo(models.GlobalRule, { foreignKey: 'global_rule_id', as: 'global_rule' });
  };

  return CompanyRule;
};

