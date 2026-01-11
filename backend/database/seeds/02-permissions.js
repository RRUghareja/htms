'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const permissions = [
      // Company Management
      { name: 'View Companies', code: 'COMPANY_VIEW', module: 'company', description: 'View company information' },
      { name: 'Edit Companies', code: 'COMPANY_EDIT', module: 'company', description: 'Edit company information' },
      
      // User Management
      { name: 'View Users', code: 'USER_VIEW', module: 'user', description: 'View users' },
      { name: 'Create Users', code: 'USER_CREATE', module: 'user', description: 'Create new users' },
      { name: 'Edit Users', code: 'USER_EDIT', module: 'user', description: 'Edit users' },
      { name: 'Delete Users', code: 'USER_DELETE', module: 'user', description: 'Delete users' },
      
      // Attendance
      { name: 'View Attendance', code: 'ATTENDANCE_VIEW', module: 'attendance', description: 'View attendance records' },
      { name: 'Edit Attendance', code: 'ATTENDANCE_EDIT', module: 'attendance', description: 'Edit attendance records' },
      
      // Leaves
      { name: 'View Leaves', code: 'LEAVE_VIEW', module: 'leave', description: 'View leave requests' },
      { name: 'Approve Leaves', code: 'LEAVE_APPROVE', module: 'leave', description: 'Approve/reject leave requests' },
      
      // Payroll
      { name: 'View Payroll', code: 'PAYROLL_VIEW', module: 'payroll', description: 'View payroll information' },
      { name: 'Create Payroll', code: 'PAYROLL_CREATE', module: 'payroll', description: 'Create payroll records' },
      { name: 'Edit Payroll', code: 'PAYROLL_EDIT', module: 'payroll', description: 'Edit payroll records' },
      
      // Chat
      { name: 'Send Messages', code: 'CHAT_SEND', module: 'chat', description: 'Send chat messages' },
      { name: 'View Messages', code: 'CHAT_VIEW', module: 'chat', description: 'View chat messages' },
      
      // Calls
      { name: 'Initiate Calls', code: 'CALL_INITIATE', module: 'call', description: 'Initiate audio/video calls' },
      
      // Meetings
      { name: 'Create Meetings', code: 'MEETING_CREATE', module: 'meeting', description: 'Create meetings' },
      { name: 'View Meetings', code: 'MEETING_VIEW', module: 'meeting', description: 'View meetings' },
      { name: 'Edit Meetings', code: 'MEETING_EDIT', module: 'meeting', description: 'Edit meetings' },
      
      // Candidates
      { name: 'View Candidates', code: 'CANDIDATE_VIEW', module: 'candidate', description: 'View candidates' },
      { name: 'Create Candidates', code: 'CANDIDATE_CREATE', module: 'candidate', description: 'Create candidates' },
      { name: 'Edit Candidates', code: 'CANDIDATE_EDIT', module: 'candidate', description: 'Edit candidates' },
      
      // Rules
      { name: 'View Rules', code: 'RULE_VIEW', module: 'rule', description: 'View rules' },
      { name: 'Edit Rules', code: 'RULE_EDIT', module: 'rule', description: 'Edit rules' },
      
      // Roles & Permissions
      { name: 'View Roles', code: 'ROLE_VIEW', module: 'role', description: 'View roles' },
      { name: 'Edit Roles', code: 'ROLE_EDIT', module: 'role', description: 'Edit roles' }
    ];

    const permissionsWithIds = permissions.map(perm => ({
      id: Sequelize.literal("gen_random_uuid()"),
      ...perm,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    }));

    await queryInterface.bulkInsert('permissions', permissionsWithIds);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('permissions', null);
  }
};

