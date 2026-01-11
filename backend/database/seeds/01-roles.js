'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const roles = [
      {
        id: Sequelize.literal("gen_random_uuid()"),
        name: 'Super Admin',
        code: 'SUPER_ADMIN',
        description: 'System super administrator with full access',
        is_system: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("gen_random_uuid()"),
        name: 'Company Admin',
        code: 'COMPANY_ADMIN',
        description: 'Company administrator',
        is_system: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("gen_random_uuid()"),
        name: 'HR',
        code: 'HR',
        description: 'Human Resources manager',
        is_system: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("gen_random_uuid()"),
        name: 'Manager',
        code: 'MANAGER',
        description: 'Department manager',
        is_system: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("gen_random_uuid()"),
        name: 'Employee',
        code: 'EMPLOYEE',
        description: 'Regular employee',
        is_system: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    await queryInterface.bulkInsert('roles', roles);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('roles', {
      code: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR', 'MANAGER', 'EMPLOYEE']
    });
  }
};

