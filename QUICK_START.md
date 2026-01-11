# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install HR Portal dependencies
cd frontend/hr-portal && npm install && cd ../..

# Install Employee Portal dependencies
cd frontend/employee-portal && npm install && cd ../..
```

### Step 2: Set Up PostgreSQL Database

1. **Create Database:**
   ```bash
   psql -U postgres
   CREATE DATABASE hrms_db;
   \q
   ```

2. **Configure Environment:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Run Migrations:**
   ```bash
   cd backend
   npx sequelize-cli db:migrate
   ```

4. **Seed Initial Data:**
   ```bash
   npx sequelize-cli db:seed:all
   ```

### Step 3: Start Backend Server

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:5000`

### Step 4: Start Frontend Applications

**Terminal 1 - HR Portal:**
```bash
cd frontend/hr-portal
npm start
```
Runs on `http://localhost:3000`

**Terminal 2 - Employee Portal:**
```bash
cd frontend/employee-portal
npm start
```
Runs on `http://localhost:3001`

### Step 5: Create Your First User

Visit `http://localhost:3000` or `http://localhost:3001` and register a new account.

Or use the API:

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

## ✅ You're All Set!

- **Backend API:** http://localhost:5000
- **HR Portal:** http://localhost:3000
- **Employee Portal:** http://localhost:3001

## 📚 Next Steps

- Read [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed database setup
- Read [SETUP.md](./SETUP.md) for complete setup instructions
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system architecture
- Read [README.md](./README.md) for project overview

## 🐛 Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running: `pg_isready`
- Check `.env` file has correct credentials
- Ensure database exists: `psql -U postgres -l`

### Port Already in Use

- Change ports in `.env` files
- Or stop processes using those ports

### Migration Errors

- Ensure PostgreSQL version is 12+
- Check database user has proper permissions
- Verify UUID extension is enabled

## 📞 Need Help?

Check the documentation files:
- `DATABASE_SETUP.md` - Database setup guide
- `SETUP.md` - Complete setup instructions
- `ARCHITECTURE.md` - System architecture
- `README.md` - Project overview

