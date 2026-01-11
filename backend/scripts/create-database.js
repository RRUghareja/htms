const { Client } = require('pg');
require('dotenv').config();

async function createDatabase() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'root',
    database: 'postgres' // Connect to default postgres database
  });

  try {
    await client.connect();
    console.log('✅ Connected to PostgreSQL');

    // Check if database exists
    const checkResult = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [process.env.DB_NAME || 'hrms_db']
    );

    if (checkResult.rows.length > 0) {
      console.log(`✅ Database '${process.env.DB_NAME || 'hrms_db'}' already exists`);
    } else {
      // Create database
      await client.query(`CREATE DATABASE ${process.env.DB_NAME || 'hrms_db'}`);
      console.log(`✅ Database '${process.env.DB_NAME || 'hrms_db'}' created successfully`);
    }

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nPlease create the database manually:');
    console.log('1. Open pgAdmin or psql');
    console.log('2. Run: CREATE DATABASE hrms_db;');
    process.exit(1);
  }
}

createDatabase();

