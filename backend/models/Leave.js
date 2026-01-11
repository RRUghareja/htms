const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Leave = sequelize.define('Leave', {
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
    type: {
      type: DataTypes.ENUM('sick', 'casual', 'annual', 'maternity', 'paternity', 'unpaid', 'other'),
      allowNull: false
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    days: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    reason: {
      type: DataTypes.TEXT
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'cancelled'),
      defaultValue: 'pending'
    },
    approved_by: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approved_at: {
      type: DataTypes.DATE
    },
    rejection_reason: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'leaves',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['user_id'] },
      { fields: ['status'] },
      { fields: ['start_date', 'end_date'] }
    ]
  });

  Leave.associate = (models) => {
    Leave.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    Leave.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Leave.belongsTo(models.User, { foreignKey: 'approved_by', as: 'approver' });
  };

  return Leave;
};

