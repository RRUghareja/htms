const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AILog = sequelize.define('AILog', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    company_id: {
      type: DataTypes.UUID,
      references: {
        model: 'companies',
        key: 'id'
      }
    },
    user_id: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    ai_type: {
      type: DataTypes.ENUM('resume_parsing', 'meeting_assistant', 'hr_chatbot', 'other'),
      allowNull: false
    },
    request_data: {
      type: DataTypes.JSONB
    },
    response_data: {
      type: DataTypes.JSONB
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      defaultValue: 'pending'
    },
    error_message: {
      type: DataTypes.TEXT
    },
    tokens_used: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    cost: {
      type: DataTypes.DECIMAL(10, 4),
      defaultValue: 0
    },
    processing_time: {
      type: DataTypes.INTEGER,
      defaultValue: 0 // in milliseconds
    }
  }, {
    tableName: 'ai_logs',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['user_id'] },
      { fields: ['ai_type'] },
      { fields: ['status'] },
      { fields: ['created_at'] }
    ]
  });

  AILog.associate = (models) => {
    AILog.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    AILog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return AILog;
};

