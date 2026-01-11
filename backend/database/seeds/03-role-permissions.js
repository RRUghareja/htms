'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Get role IDs
    const roles = await queryInterface.sequelize.query(
      "SELECT id, code FROM roles WHERE deleted_at IS NULL",
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Get permission IDs
    const permissions = await queryInterface.sequelize.query(
      "SELECT id, code FROM permissions WHERE deleted_at IS NULL",
      { type: Sequelize.QueryTypes.SELECT }
    );

    const roleMap = {};
    roles.forEach(role => {
      roleMap[role.code] = role.id;
    });

    const permMap = {};
    permissions.forEach(perm => {
      permMap[perm.code] = perm.id;
    });

    const rolePermissions = [];

    // SUPER_ADMIN - All permissions
    if (roleMap['SUPER_ADMIN']) {
      Object.values(permMap).forEach(permId => {
        rolePermissions.push({
          id: Sequelize.literal("gen_random_uuid()"),
          role_id: roleMap['SUPER_ADMIN'],
          permission_id: permId,
          created_at: new Date(),
          updated_at: new Date()
        });
      });
    }

    // COMPANY_ADMIN - Most permissions except system-level
    if (roleMap['COMPANY_ADMIN']) {
      const companyAdminPerms = [
        'COMPANY_VIEW', 'COMPANY_EDIT',
        'USER_VIEW', 'USER_CREATE', 'USER_EDIT', 'USER_DELETE',
        'ATTENDANCE_VIEW', 'ATTENDANCE_EDIT',
        'LEAVE_VIEW', 'LEAVE_APPROVE',
        'PAYROLL_VIEW', 'PAYROLL_CREATE', 'PAYROLL_EDIT',
        'CHAT_SEND', 'CHAT_VIEW',
        'CALL_INITIATE',
        'MEETING_CREATE', 'MEETING_VIEW', 'MEETING_EDIT',
        'CANDIDATE_VIEW', 'CANDIDATE_CREATE', 'CANDIDATE_EDIT',
        'RULE_VIEW', 'RULE_EDIT',
        'ROLE_VIEW', 'ROLE_EDIT'
      ];
      companyAdminPerms.forEach(permCode => {
        if (permMap[permCode]) {
          rolePermissions.push({
            id: Sequelize.literal("gen_random_uuid()"),
            role_id: roleMap['COMPANY_ADMIN'],
            permission_id: permMap[permCode],
            created_at: new Date(),
            updated_at: new Date()
          });
        }
      });
    }

    // HR - HR-related permissions
    if (roleMap['HR']) {
      const hrPerms = [
        'USER_VIEW', 'USER_CREATE', 'USER_EDIT',
        'ATTENDANCE_VIEW', 'ATTENDANCE_EDIT',
        'LEAVE_VIEW', 'LEAVE_APPROVE',
        'PAYROLL_VIEW', 'PAYROLL_CREATE', 'PAYROLL_EDIT',
        'CHAT_SEND', 'CHAT_VIEW',
        'CALL_INITIATE',
        'MEETING_CREATE', 'MEETING_VIEW', 'MEETING_EDIT',
        'CANDIDATE_VIEW', 'CANDIDATE_CREATE', 'CANDIDATE_EDIT'
      ];
      hrPerms.forEach(permCode => {
        if (permMap[permCode]) {
          rolePermissions.push({
            id: Sequelize.literal("gen_random_uuid()"),
            role_id: roleMap['HR'],
            permission_id: permMap[permCode],
            created_at: new Date(),
            updated_at: new Date()
          });
        }
      });
    }

    // MANAGER - Team management permissions
    if (roleMap['MANAGER']) {
      const managerPerms = [
        'USER_VIEW',
        'ATTENDANCE_VIEW',
        'LEAVE_VIEW', 'LEAVE_APPROVE',
        'CHAT_SEND', 'CHAT_VIEW',
        'CALL_INITIATE',
        'MEETING_CREATE', 'MEETING_VIEW', 'MEETING_EDIT'
      ];
      managerPerms.forEach(permCode => {
        if (permMap[permCode]) {
          rolePermissions.push({
            id: Sequelize.literal("gen_random_uuid()"),
            role_id: roleMap['MANAGER'],
            permission_id: permMap[permCode],
            created_at: new Date(),
            updated_at: new Date()
          });
        }
      });
    }

    // EMPLOYEE - Basic permissions
    if (roleMap['EMPLOYEE']) {
      const employeePerms = [
        'USER_VIEW',
        'ATTENDANCE_VIEW',
        'LEAVE_VIEW',
        'PAYROLL_VIEW',
        'CHAT_SEND', 'CHAT_VIEW',
        'CALL_INITIATE',
        'MEETING_VIEW'
      ];
      employeePerms.forEach(permCode => {
        if (permMap[permCode]) {
          rolePermissions.push({
            id: Sequelize.literal("gen_random_uuid()"),
            role_id: roleMap['EMPLOYEE'],
            permission_id: permMap[permCode],
            created_at: new Date(),
            updated_at: new Date()
          });
        }
      });
    }

    if (rolePermissions.length > 0) {
      await queryInterface.bulkInsert('role_permissions', rolePermissions);
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('role_permissions', null);
  }
};

