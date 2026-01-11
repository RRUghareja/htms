'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('company_rules', {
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
      global_rule_id: {
        type: Sequelize.UUID,
        references: {
          model: 'global_rules',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      key: {
        type: Sequelize.STRING,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      value: {
        type: Sequelize.JSONB,
        allowNull: false
      },
      type: {
        type: Sequelize.ENUM('string', 'number', 'boolean', 'object', 'array'),
        allowNull: false
      },
      category: {
        type: Sequelize.STRING,
        allowNull: false
      },
      override_global: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      created_by: {
        type: Sequelize.UUID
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

    await queryInterface.addIndex('company_rules', ['company_id']);
    await queryInterface.addIndex('company_rules', ['key']);
    await queryInterface.addIndex('company_rules', ['category']);
    await queryInterface.addIndex('company_rules', ['is_active']);
    await queryInterface.addIndex('company_rules', ['company_id', 'key'], {
      unique: true,
      name: 'company_rules_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('company_rules');
  }
};

