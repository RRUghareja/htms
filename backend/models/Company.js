const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Company = sequelize.define('Company', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    domain: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING
    },
    address: {
      type: DataTypes.TEXT
    },
    logo: {
      type: DataTypes.STRING
    },
    subscription_plan: {
      type: DataTypes.ENUM('free', 'basic', 'premium', 'enterprise'),
      defaultValue: 'free'
    },
    subscription_status: {
      type: DataTypes.ENUM('active', 'suspended', 'cancelled'),
      defaultValue: 'active'
    },
    settings: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'companies',
    indexes: [
      { fields: ['domain'] },
      { fields: ['email'] },
      { fields: ['is_active'] }
    ]
  });

  Company.associate = (models) => {
    Company.hasMany(models.User, { foreignKey: 'company_id', as: 'users' });
    Company.hasMany(models.CompanyRule, { foreignKey: 'company_id', as: 'rules' });
    Company.hasMany(models.Attendance, { foreignKey: 'company_id', as: 'attendances' });
    Company.hasMany(models.Leave, { foreignKey: 'company_id', as: 'leaves' });
    Company.hasMany(models.Payroll, { foreignKey: 'company_id', as: 'payrolls' });
    Company.hasMany(models.Meeting, { foreignKey: 'company_id', as: 'meetings' });
    Company.hasMany(models.Candidate, { foreignKey: 'company_id', as: 'candidates' });
  };

  return Company;
};

