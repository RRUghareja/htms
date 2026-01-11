'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('meetings', {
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
      organizer_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT
      },
      meeting_type: {
        type: Sequelize.ENUM('instant', 'scheduled'),
        defaultValue: 'instant'
      },
      scheduled_at: {
        type: Sequelize.DATE
      },
      duration: {
        type: Sequelize.INTEGER,
        defaultValue: 60
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
        defaultValue: 'scheduled'
      },
      meeting_url: {
        type: Sequelize.STRING
      },
      room_id: {
        type: Sequelize.STRING,
        unique: true
      },
      settings: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      started_at: {
        type: Sequelize.DATE
      },
      ended_at: {
        type: Sequelize.DATE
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

    await queryInterface.addIndex('meetings', ['company_id']);
    await queryInterface.addIndex('meetings', ['organizer_id']);
    await queryInterface.addIndex('meetings', ['status']);
    await queryInterface.addIndex('meetings', ['scheduled_at']);
    await queryInterface.addIndex('meetings', ['room_id']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('meetings');
  }
};

