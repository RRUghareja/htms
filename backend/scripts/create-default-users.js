require('dotenv').config();
const db = require('../models');
const bcrypt = require('bcryptjs');

async function createDefaultUsers() {
  try {
    console.log('🔧 Creating default users...\n');

    // Find or create a default company
    let company = await db.Company.findOne({ where: { domain: 'default' } });
    
    if (!company) {
      company = await db.Company.create({
        name: 'Default Company',
        domain: 'default',
        email: 'admin@default.com',
        subscription_plan: 'premium',
        subscription_status: 'active'
      });
      console.log('✅ Created default company');
    } else {
      console.log('✅ Using existing default company');
    }

    // Get roles
    const superAdminRole = await db.Role.findOne({ where: { code: 'SUPER_ADMIN' } });
    const companyAdminRole = await db.Role.findOne({ where: { code: 'COMPANY_ADMIN' } });
    const hrRole = await db.Role.findOne({ where: { code: 'HR' } });
    const managerRole = await db.Role.findOne({ where: { code: 'MANAGER' } });
    const employeeRole = await db.Role.findOne({ where: { code: 'EMPLOYEE' } });

    if (!superAdminRole || !companyAdminRole || !hrRole || !managerRole || !employeeRole) {
      console.error('❌ Roles not found. Please run seed scripts first:');
      console.error('   npx sequelize-cli db:seed:all');
      process.exit(1);
    }

    const defaultPassword = await bcrypt.hash('Admin123!', 10);

    // User 1: Super Admin
    let user1 = await db.User.findOne({ 
      where: { email: 'superadmin@hrms.com', company_id: company.id } 
    });

    if (!user1) {
      user1 = await db.User.create({
        company_id: company.id,
        email: 'superadmin@hrms.com',
        password: defaultPassword,
        first_name: 'Super',
        last_name: 'Admin',
        employee_id: 'EMP001',
        department: 'IT',
        designation: 'System Administrator',
        is_active: true
      });
      await user1.setRoles([superAdminRole]);
      console.log('✅ Created User 1: Super Admin');
      console.log('   Email: superadmin@hrms.com');
      console.log('   Password: Admin123!');
    } else {
      console.log('ℹ️  User 1 (Super Admin) already exists');
    }

    // User 2: Company Admin / HR
    let user2 = await db.User.findOne({ 
      where: { email: 'admin@hrms.com', company_id: company.id } 
    });

    if (!user2) {
      user2 = await db.User.create({
        company_id: company.id,
        email: 'admin@hrms.com',
        password: defaultPassword,
        first_name: 'Company',
        last_name: 'Admin',
        employee_id: 'EMP002',
        department: 'HR',
        designation: 'HR Manager',
        is_active: true
      });
      await user2.setRoles([companyAdminRole, hrRole]);
      console.log('✅ Created User 2: Company Admin/HR');
      console.log('   Email: admin@hrms.com');
      console.log('   Password: Admin123!');
    } else {
      console.log('ℹ️  User 2 (Company Admin) already exists');
    }

    // User 3: Manager (optional)
    let user3 = await db.User.findOne({ 
      where: { email: 'manager@hrms.com', company_id: company.id } 
    });

    if (!user3) {
      user3 = await db.User.create({
        company_id: company.id,
        email: 'manager@hrms.com',
        password: defaultPassword,
        first_name: 'John',
        last_name: 'Manager',
        employee_id: 'EMP003',
        department: 'Sales',
        designation: 'Sales Manager',
        is_active: true
      });
      await user3.setRoles([managerRole]);
      console.log('✅ Created User 3: Manager');
      console.log('   Email: manager@hrms.com');
      console.log('   Password: Admin123!');
    } else {
      console.log('ℹ️  User 3 (Manager) already exists');
    }

    // User 4: Employee (optional)
    let user4 = await db.User.findOne({ 
      where: { email: 'employee@hrms.com', company_id: company.id } 
    });

    if (!user4) {
      user4 = await db.User.create({
        company_id: company.id,
        email: 'employee@hrms.com',
        password: defaultPassword,
        first_name: 'Jane',
        last_name: 'Employee',
        employee_id: 'EMP004',
        department: 'Sales',
        designation: 'Sales Executive',
        is_active: true
      });
      await user4.setRoles([employeeRole]);
      console.log('✅ Created User 4: Employee');
      console.log('   Email: employee@hrms.com');
      console.log('   Password: Admin123!');
    } else {
      console.log('ℹ️  User 4 (Employee) already exists');
    }

    console.log('\n🎉 Default users created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('User 1 - Super Admin:');
    console.log('  Email: superadmin@hrms.com');
    console.log('  Password: Admin123!');
    console.log('  Role: SUPER_ADMIN');
    console.log('');
    console.log('User 2 - Company Admin/HR:');
    console.log('  Email: admin@hrms.com');
    console.log('  Password: Admin123!');
    console.log('  Role: COMPANY_ADMIN, HR');
    console.log('');
    console.log('User 3 - Manager:');
    console.log('  Email: manager@hrms.com');
    console.log('  Password: Admin123!');
    console.log('  Role: MANAGER');
    console.log('');
    console.log('User 4 - Employee:');
    console.log('  Email: employee@hrms.com');
    console.log('  Password: Admin123!');
    console.log('  Role: EMPLOYEE');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🌐 Access URLs:');
    console.log('  HR Portal: http://localhost:3000');
    console.log('  Employee Portal: http://localhost:3001');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating default users:', error);
    process.exit(1);
  }
}

createDefaultUsers();

