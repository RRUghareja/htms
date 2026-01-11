#!/bin/bash

echo "🚀 HRMS Setup Script"
echo "==================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

print_success "Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_success "npm found: $(npm --version)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL not found. You'll need to set up the database manually."
else
    print_success "PostgreSQL found: $(psql --version)"
fi

echo ""
echo "📦 Step 1: Installing root dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_success "Root dependencies installed"
else
    print_error "Failed to install root dependencies"
    exit 1
fi

echo ""
echo "📦 Step 2: Installing backend dependencies..."
cd backend
if [ ! -f "package.json" ]; then
    print_error "backend/package.json not found"
    exit 1
fi

npm install
if [ $? -eq 0 ]; then
    print_success "Backend dependencies installed"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi
cd ..

echo ""
echo "📦 Step 3: Installing HR Portal dependencies..."
cd frontend/hr-portal
if [ ! -f "package.json" ]; then
    print_error "frontend/hr-portal/package.json not found"
    exit 1
fi

npm install
if [ $? -eq 0 ]; then
    print_success "HR Portal dependencies installed"
else
    print_error "Failed to install HR Portal dependencies"
    exit 1
fi
cd ../..

echo ""
echo "📦 Step 4: Installing Employee Portal dependencies..."
cd frontend/employee-portal
if [ ! -f "package.json" ]; then
    print_error "frontend/employee-portal/package.json not found"
    exit 1
fi

npm install
if [ $? -eq 0 ]; then
    print_success "Employee Portal dependencies installed"
else
    print_error "Failed to install Employee Portal dependencies"
    exit 1
fi
cd ../..

echo ""
echo "📝 Step 5: Setting up environment files..."

# Backend .env
if [ ! -f "backend/.env" ]; then
    if [ -f "backend/.env.example" ]; then
        cp backend/.env.example backend/.env
        print_success "Created backend/.env from .env.example"
        print_warning "Please edit backend/.env with your database credentials"
    else
        print_warning "backend/.env.example not found, skipping"
    fi
else
    print_warning "backend/.env already exists, skipping"
fi

# HR Portal .env
if [ ! -f "frontend/hr-portal/.env" ]; then
    if [ -f "frontend/hr-portal/.env.example" ]; then
        cp frontend/hr-portal/.env.example frontend/hr-portal/.env
        print_success "Created frontend/hr-portal/.env"
    else
        print_warning "frontend/hr-portal/.env.example not found, skipping"
    fi
else
    print_warning "frontend/hr-portal/.env already exists, skipping"
fi

# Employee Portal .env
if [ ! -f "frontend/employee-portal/.env" ]; then
    if [ -f "frontend/employee-portal/.env.example" ]; then
        cp frontend/employee-portal/.env.example frontend/employee-portal/.env
        print_success "Created frontend/employee-portal/.env"
    else
        print_warning "frontend/employee-portal/.env.example not found, skipping"
    fi
else
    print_warning "frontend/employee-portal/.env already exists, skipping"
fi

echo ""
echo "🗄️  Step 6: Database Setup"
echo "============================"
echo ""
echo "To set up the database, please:"
echo "1. Create PostgreSQL database:"
echo "   psql -U postgres"
echo "   CREATE DATABASE hrms_db;"
echo "   \\q"
echo ""
echo "2. Edit backend/.env with your database credentials"
echo ""
echo "3. Run migrations:"
echo "   cd backend"
echo "   npx sequelize-cli db:migrate"
echo ""
echo "4. Seed initial data:"
echo "   npx sequelize-cli db:seed:all"
echo ""

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "1. Set up PostgreSQL database (see instructions above)"
echo "2. Configure backend/.env with database credentials"
echo "3. Run database migrations and seeds"
echo "4. Start the servers:"
echo ""
echo "   Terminal 1 - Backend:"
echo "   cd backend && npm run dev"
echo ""
echo "   Terminal 2 - HR Portal:"
echo "   cd frontend/hr-portal && npm start"
echo ""
echo "   Terminal 3 - Employee Portal:"
echo "   cd frontend/employee-portal && npm start"
echo ""

