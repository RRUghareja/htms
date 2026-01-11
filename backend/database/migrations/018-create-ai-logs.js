'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('ai_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true
      },
      company_id: {
        type: Sequelize.UUID,
        references: {
          model: 'companies',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      user_id: {
        type: Sequelize.UUID,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      ai_type: {
        type: Sequelize.ENUM('resume_parsing', 'meeting_assistant', 'hr_chatbot', 'other'),
        allowNull: false
      },
      request_data: {
        type: Sequelize.JSONB
      },
      response_data: {
        type: Sequelize.JSONB
      },
      status: {
        type: Sequelize.ENUM('pending', 'processing', 'completed', 'failed'),
        defaultValue: 'pending'
      },
      error_message: {
        type: Sequelize.TEXT
      },
      tokens_used: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      cost: {
        type: Sequelize.DECIMAL(10, 4),
        defaultValue: 0
      },
      processing_time: {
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

    await queryInterface.addIndex('ai_logs', ['company_id']);
    await queryInterface.addIndex('ai_logs', ['user_id']);
    await queryInterface.addIndex('ai_logs', ['ai_type']);
    await queryInterface.addIndex('ai_logs', ['status']);
    await queryInterface.addIndex('ai_logs', ['created_at']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('ai_logs');
  }
};

