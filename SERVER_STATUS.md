# 🚀 Server Status

All three servers have been started in the background!

## Running Servers

### ✅ Backend Server
- **Status**: Starting...
- **URL**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **Location**: `backend/`

### ✅ HR Portal
- **Status**: Starting...
- **URL**: http://localhost:3000
- **Location**: `frontend/hr-portal/`

### ✅ Employee Portal
- **Status**: Starting...
- **URL**: http://localhost:3001
- **Location**: `frontend/employee-portal/`

## ⚠️ Important Notes

### Database Setup Required

Before the backend can fully function, you need to:

1. **Create PostgreSQL Database:**
   ```bash
   psql -U postgres
   CREATE DATABASE hrms_db;
   \q
   ```

2. **Configure `backend/.env`:**
   - Update `DB_PASSWORD` with your PostgreSQL password
   - Update `JWT_SECRET` and `JWT_REFRESH_SECRET` with strong random strings

3. **Run Migrations:**
   ```bash
   cd backend
   npx sequelize-cli db:migrate
   ```

4. **Seed Data:**
   ```bash
   npx sequelize-cli db:seed:all
   ```

### Expected Behavior

- **Backend**: May show database connection errors until database is set up
- **HR Portal**: Will start but API calls will fail until backend is connected to database
- **Employee Portal**: Will start but API calls will fail until backend is connected to database

## 🔍 Check Server Status

### Backend Health Check
```bash
curl http://localhost:5000/health
```

### Check if Ports are Listening
```bash
# Windows PowerShell
netstat -ano | findstr :5000
netstat -ano | findstr :3000
netstat -ano | findstr :3001
```

## 🛑 Stop Servers

To stop all servers:

### Windows PowerShell
```powershell
# Stop all Node processes
Get-Process -Name node | Stop-Process -Force
```

### Or stop individually
```powershell
# Find process IDs
Get-Process -Name node

# Stop specific process
Stop-Process -Id <PID> -Force
```

## 📝 Next Steps

1. ✅ Servers are starting
2. ⏭️ Set up PostgreSQL database
3. ⏭️ Configure backend/.env
4. ⏭️ Run database migrations
5. ⏭️ Seed initial data
6. ⏭️ Test the applications

## 🌐 Access Applications

Once everything is set up:

- **HR Portal**: Open http://localhost:3000 in your browser
- **Employee Portal**: Open http://localhost:3001 in your browser
- **Backend API**: http://localhost:5000/api

## 🐛 Troubleshooting

### Backend Won't Start
- Check if port 5000 is already in use
- Verify database credentials in `backend/.env`
- Check for syntax errors in backend code

### Frontend Won't Start
- Check if ports 3000 or 3001 are already in use
- Verify `node_modules` are installed
- Check for TypeScript errors

### Database Connection Errors
- Verify PostgreSQL is running
- Check database credentials
- Ensure database exists
- Check network connectivity

