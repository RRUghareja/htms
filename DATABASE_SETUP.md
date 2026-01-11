# Database Setup Guide

## Prerequisites

- PostgreSQL 12 or higher installed and running
- Node.js and npm installed
- Backend dependencies installed (`npm install` in `backend/` directory)

## Step 1: Create PostgreSQL Database

### Option A: Using psql Command Line

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE hrms_db;

# Create user (optional, if not using default postgres user)
CREATE USER hrms_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE hrms_db TO hrms_user;

# Exit psql
\q
```

### Option B: Using pgAdmin

1. Open pgAdmin
2. Right-click on "Databases" → "Create" → "Database"
3. Name: `hrms_db`
4. Owner: `postgres` (or your user)
5. Click "Save"

## Step 2: Configure Environment Variables

Create or update `backend/.env` file:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hrms_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_this
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here_change_this
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Server Configuration
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# CORS (comma-separated)
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# Optional: Redis (for queues)
REDIS_HOST=localhost
REDIS_PORT=6379

# Optional: n8n Integration
N8N_WEBHOOK_URL=http://localhost:5678/webhook
N8N_API_KEY=your_n8n_api_key

# Optional: AI Services
OPENAI_API_KEY=your_openai_api_key
AI_SERVICE_URL=http://localhost:8000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

**Important:** Change the JWT secrets to strong random strings in production!

## Step 3: Run Database Migrations

Navigate to the backend directory:

```bash
cd backend
```

Run migrations to create all tables:

```bash
npx sequelize-cli db:migrate
```

This will create all the following tables:
- companies
- roles
- permissions
- role_permissions
- users
- user_roles
- global_rules
- company_rules
- attendances
- leaves
- payrolls
- messages
- meetings
- meeting_participants
- calls
- candidates
- resumes
- ai_logs
- meeting_summaries
- workflow_logs
- notifications

## Step 4: Seed Initial Data

Seed the database with default roles and permissions:

```bash
npx sequelize-cli db:seed:all
```

This will create:
- 5 default roles (SUPER_ADMIN, COMPANY_ADMIN, HR, MANAGER, EMPLOYEE)
- 20+ default permissions
- Role-permission mappings

## Step 5: Verify Setup

### Check Tables

```bash
# Connect to database
psql -U postgres -d hrms_db

# List tables
\dt

# Check roles
SELECT * FROM roles;

# Check permissions
SELECT * FROM permissions;

# Exit
\q
```

### Test Database Connection

You can test the connection by starting the backend server:

```bash
cd backend
npm run dev
```

If the server starts without database errors, the setup is successful!

## Step 6: Create First Admin User

After the database is set up, you can create your first admin user via the registration API:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!",
    "first_name": "Admin",
    "last_name": "User",
    "company_name": "My Company",
    "company_domain": "mycompany"
  }'
```

Or use the frontend registration form once it's built.

## Troubleshooting

### Migration Errors

If migrations fail:

1. **Check database connection:**
   ```bash
   psql -U postgres -d hrms_db -c "SELECT version();"
   ```

2. **Check .env file:**
   Ensure all database credentials are correct

3. **Drop and recreate (development only):**
   ```bash
   npx sequelize-cli db:migrate:undo:all
   npx sequelize-cli db:migrate
   ```

### Permission Errors

If you get permission errors:

```sql
-- Grant necessary privileges
GRANT ALL PRIVILEGES ON DATABASE hrms_db TO your_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_user;
```

### UUID Extension

If you get errors about `gen_random_uuid()`:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

Or use PostgreSQL 13+ which has it built-in.

## Production Setup

For production:

1. Use strong database passwords
2. Enable SSL for database connections
3. Set up database backups
4. Use connection pooling
5. Monitor database performance
6. Set up read replicas if needed

## Next Steps

After database setup:

1. ✅ Database created and migrated
2. ✅ Initial data seeded
3. ⏭️ Start backend server
4. ⏭️ Build frontend applications
5. ⏭️ Configure n8n workflows (optional)
6. ⏭️ Set up AI services (optional)

