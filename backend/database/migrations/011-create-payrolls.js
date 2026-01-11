'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('payrolls', {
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
      month: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      year: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      base_salary: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      allowances: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      deductions: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      gross_salary: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      net_salary: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('draft', 'processed', 'paid', 'cancelled'),
        defaultValue: 'draft'
      },
      paid_at: {
        type: Sequelize.DATE
      },
      payslip_url: {
        type: Sequelize.STRING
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

    await queryInterface.addIndex('payrolls', ['company_id']);
    await queryInterface.addIndex('payrolls', ['user_id']);
    await queryInterface.addIndex('payrolls', ['month', 'year']);
    await queryInterface.addIndex('payrolls', ['user_id', 'month', 'year'], {
      unique: true,
      name: 'payrolls_user_month_year_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('payrolls');
  }
};

