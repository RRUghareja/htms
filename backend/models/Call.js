const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Call = sequelize.define('Call', {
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
    caller_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    receiver_id: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    call_type: {
      type: DataTypes.ENUM('audio', 'video'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('initiated', 'ringing', 'ongoing', 'completed', 'missed', 'rejected', 'cancelled'),
      defaultValue: 'initiated'
    },
    started_at: {
      type: DataTypes.DATE
    },
    ended_at: {
      type: DataTypes.DATE
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 0 // in seconds
    },
    is_group: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    room_id: {
      type: DataTypes.STRING
    }
  }, {
    tableName: 'calls',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['caller_id'] },
      { fields: ['receiver_id'] },
      { fields: ['status'] },
      { fields: ['created_at'] }
    ]
  });

  Call.associate = (models) => {
    Call.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    Call.belongsTo(models.User, { foreignKey: 'caller_id', as: 'caller' });
    Call.belongsTo(models.User, { foreignKey: 'receiver_id', as: 'receiver' });
  };

  return Call;
};

