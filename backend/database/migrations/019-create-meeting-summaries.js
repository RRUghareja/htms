'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('meeting_summaries', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true
      },
      meeting_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'meetings',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      transcription: {
        type: Sequelize.TEXT
      },
      summary: {
        type: Sequelize.TEXT
      },
      action_items: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      key_points: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      participants_summary: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      duration: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      status: {
        type: Sequelize.ENUM('processing', 'completed', 'failed'),
        defaultValue: 'processing'
      },
      error_message: {
        type: Sequelize.TEXT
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

    await queryInterface.addIndex('meeting_summaries', ['meeting_id']);
    await queryInterface.addIndex('meeting_summaries', ['status']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('meeting_summaries');
  }
};

