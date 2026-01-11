@echo off
echo 🚀 HRMS Setup Script
echo ===================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    exit /b 1
)

node --version
echo ✅ Node.js found

REM Check if npm is installed
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm is not installed. Please install npm first.
    exit /b 1
)

npm --version
echo ✅ npm found

echo.
echo 📦 Step 1: Installing root dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install root dependencies
    exit /b 1
)
echo ✅ Root dependencies installed

echo.
echo 📦 Step 2: Installing backend dependencies...
cd backend
if not exist "package.json" (
    echo ❌ backend/package.json not found
    exit /b 1
)

call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install backend dependencies
    exit /b 1
)
echo ✅ Backend dependencies installed
cd ..

echo.
echo 📦 Step 3: Installing HR Portal dependencies...
cd frontend\hr-portal
if not exist "package.json" (
    echo ❌ frontend/hr-portal/package.json not found
    exit /b 1
)

call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install HR Portal dependencies
    exit /b 1
)
echo ✅ HR Portal dependencies installed
cd ..\..

echo.
echo 📦 Step 4: Installing Employee Portal dependencies...
cd frontend\employee-portal
if not exist "package.json" (
    echo ❌ frontend/employee-portal/package.json not found
    exit /b 1
)

call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install Employee Portal dependencies
    exit /b 1
)
echo ✅ Employee Portal dependencies installed
cd ..\..

echo.
echo 📝 Step 5: Setting up environment files...

REM Backend .env
if not exist "backend\.env" (
    if exist "backend\.env.example" (
        copy "backend\.env.example" "backend\.env" >nul
        echo ✅ Created backend/.env from .env.example
        echo ⚠️  Please edit backend/.env with your database credentials
    ) else (
        echo ⚠️  backend/.env.example not found, skipping
    )
) else (
    echo ⚠️  backend/.env already exists, skipping
)

REM HR Portal .env
if not exist "frontend\hr-portal\.env" (
    if exist "frontend\hr-portal\.env.example" (
        copy "frontend\hr-portal\.env.example" "frontend\hr-portal\.env" >nul
        echo ✅ Created frontend/hr-portal/.env
    ) else (
        echo ⚠️  frontend/hr-portal/.env.example not found, skipping
    )
) else (
    echo ⚠️  frontend/hr-portal/.env already exists, skipping
)

REM Employee Portal .env
if not exist "frontend\employee-portal\.env" (
    if exist "frontend\employee-portal\.env.example" (
        copy "frontend\employee-portal\.env.example" "frontend\employee-portal\.env" >nul
        echo ✅ Created frontend/employee-portal/.env
    ) else (
        echo ⚠️  frontend/employee-portal/.env.example not found, skipping
    )
) else (
    echo ⚠️  frontend/employee-portal/.env already exists, skipping
)

echo.
echo 🗄️  Step 6: Database Setup
echo ============================
echo.
echo To set up the database, please:
echo 1. Create PostgreSQL database:
echo    psql -U postgres
echo    CREATE DATABASE hrms_db;
echo    \q
echo.
echo 2. Edit backend/.env with your database credentials
echo.
echo 3. Run migrations:
echo    cd backend
echo    npx sequelize-cli db:migrate
echo.
echo 4. Seed initial data:
echo    npx sequelize-cli db:seed:all
echo.

echo.
echo 🎉 Setup Complete!
echo ==================
echo.
echo Next steps:
echo 1. Set up PostgreSQL database (see instructions above)
echo 2. Configure backend/.env with database credentials
echo 3. Run database migrations and seeds
echo 4. Start the servers:
echo.
echo    Terminal 1 - Backend:
echo    cd backend ^&^& npm run dev
echo.
echo    Terminal 2 - HR Portal:
echo    cd frontend\hr-portal ^&^& npm start
echo.
echo    Terminal 3 - Employee Portal:
echo    cd frontend\employee-portal ^&^& npm start
echo.

pause

