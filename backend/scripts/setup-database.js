#!/usr/bin/env node

/**
 * Database Setup Script
 * 
 * This script helps set up the PostgreSQL database for the HRMS system.
 * Run this after creating the database manually.
 */

require('dotenv').config();
const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupDatabase() {
  console.log('🚀 HRMS Database Setup\n');
  console.log('This script will:');
  console.log('1. Run database migrations');
  console.log('2. Seed initial data (roles & permissions)\n');

  const confirm = await question('Continue? (y/n): ');
  if (confirm.toLowerCase() !== 'y') {
    console.log('Setup cancelled.');
    rl.close();
    process.exit(0);
  }

  try {
    console.log('\n📦 Running migrations...');
    execSync('npx sequelize-cli db:migrate', {
      stdio: 'inherit',
      cwd: __dirname + '/..'
    });
    console.log('✅ Migrations completed!\n');

    console.log('🌱 Seeding initial data...');
    execSync('npx sequelize-cli db:seed:all', {
      stdio: 'inherit',
      cwd: __dirname + '/..'
    });
    console.log('✅ Seeding completed!\n');

    console.log('🎉 Database setup completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Start the backend server: npm run dev');
    console.log('2. Register your first company/admin user via API');
    console.log('3. Start building the frontend applications\n');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

setupDatabase();

