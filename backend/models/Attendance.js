const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Attendance = sequelize.define('Attendance', {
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
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    check_in: {
      type: DataTypes.DATE
    },
    check_out: {
      type: DataTypes.DATE
    },
    break_duration: {
      type: DataTypes.INTEGER,
      defaultValue: 0 // in minutes
    },
    work_duration: {
      type: DataTypes.INTEGER,
      defaultValue: 0 // in minutes
    },
    status: {
      type: DataTypes.ENUM('present', 'absent', 'half_day', 'leave', 'holiday'),
      defaultValue: 'absent'
    },
    location: {
      type: DataTypes.JSONB
    },
    notes: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'attendances',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['user_id'] },
      { fields: ['date'] },
      { unique: true, fields: ['user_id', 'date'] }
    ]
  });

  Attendance.associate = (models) => {
    Attendance.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    Attendance.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Attendance;
};

