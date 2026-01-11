const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Payroll = sequelize.define('Payroll', {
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
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    base_salary: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    allowances: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    deductions: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    gross_salary: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    net_salary: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('draft', 'processed', 'paid', 'cancelled'),
      defaultValue: 'draft'
    },
    paid_at: {
      type: DataTypes.DATE
    },
    payslip_url: {
      type: DataTypes.STRING
    }
  }, {
    tableName: 'payrolls',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['user_id'] },
      { fields: ['month', 'year'] },
      { unique: true, fields: ['user_id', 'month', 'year'] }
    ]
  });

  Payroll.associate = (models) => {
    Payroll.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    Payroll.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Payroll;
};

