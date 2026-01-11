const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const WorkflowLog = sequelize.define('WorkflowLog', {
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
    workflow_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    trigger_type: {
      type: DataTypes.ENUM('webhook', 'scheduled', 'manual', 'event'),
      allowNull: false
    },
    trigger_data: {
      type: DataTypes.JSONB
    },
    n8n_execution_id: {
      type: DataTypes.STRING
    },
    status: {
      type: DataTypes.ENUM('pending', 'running', 'completed', 'failed'),
      defaultValue: 'pending'
    },
    result_data: {
      type: DataTypes.JSONB
    },
    error_message: {
      type: DataTypes.TEXT
    },
    execution_time: {
      type: DataTypes.INTEGER,
      defaultValue: 0 // in milliseconds
    }
  }, {
    tableName: 'workflow_logs',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['workflow_name'] },
      { fields: ['status'] },
      { fields: ['created_at'] }
    ]
  });

  WorkflowLog.associate = (models) => {
    WorkflowLog.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
  };

  return WorkflowLog;
};

