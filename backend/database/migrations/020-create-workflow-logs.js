'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('workflow_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true
      },
      company_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'companies',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      workflow_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      trigger_type: {
        type: Sequelize.ENUM('webhook', 'scheduled', 'manual', 'event'),
        allowNull: false
      },
      trigger_data: {
        type: Sequelize.JSONB
      },
      n8n_execution_id: {
        type: Sequelize.STRING
      },
      status: {
        type: Sequelize.ENUM('pending', 'running', 'completed', 'failed'),
        defaultValue: 'pending'
      },
      result_data: {
        type: Sequelize.JSONB
      },
      error_message: {
        type: Sequelize.TEXT
      },
      execution_time: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deleted_at: {
        type: Sequelize.DATE
      }
    });

    await queryInterface.addIndex('workflow_logs', ['company_id']);
    await queryInterface.addIndex('workflow_logs', ['workflow_name']);
    await queryInterface.addIndex('workflow_logs', ['status']);
    await queryInterface.addIndex('workflow_logs', ['created_at']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('workflow_logs');
  }
};

