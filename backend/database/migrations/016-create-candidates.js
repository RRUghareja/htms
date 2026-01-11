'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('candidates', {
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
      first_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false
      },
      phone: {
        type: Sequelize.STRING
      },
      skills: {
        type: Sequelize.ARRAY(Sequelize.STRING),
        defaultValue: []
      },
      experience_years: {
        type: Sequelize.INTEGER
      },
      current_position: {
        type: Sequelize.STRING
      },
      current_company: {
        type: Sequelize.STRING
      },
      education: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      experience: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      parsed_data: {
        type: Sequelize.JSONB,
        defaultValue: {}
      },
      score: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0
      },
      status: {
        type: Sequelize.ENUM('new', 'reviewing', 'shortlisted', 'interviewing', 'offered', 'hired', 'rejected'),
        defaultValue: 'new'
      },
      job_role_id: {
        type: Sequelize.UUID
      },
      notes: {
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

    await queryInterface.addIndex('candidates', ['company_id']);
    await queryInterface.addIndex('candidates', ['email']);
    await queryInterface.addIndex('candidates', ['status']);
    await queryInterface.addIndex('candidates', ['score']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('candidates');
  }
};

