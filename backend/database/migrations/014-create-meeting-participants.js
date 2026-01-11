'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('meeting_participants', {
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
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      role: {
        type: Sequelize.ENUM('host', 'co_host', 'attendee'),
        defaultValue: 'attendee'
      },
      joined_at: {
        type: Sequelize.DATE
      },
      left_at: {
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
      }
    });

    await queryInterface.addIndex('meeting_participants', ['meeting_id']);
    await queryInterface.addIndex('meeting_participants', ['user_id']);
    await queryInterface.addIndex('meeting_participants', ['meeting_id', 'user_id'], {
      unique: true,
      name: 'meeting_participants_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('meeting_participants');
  }
};

