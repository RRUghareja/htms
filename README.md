# Enterprise Multi-Tenant SaaS HRMS

A comprehensive HRMS system with AI features, automation, and real-time communication.

## ✨ Features

- ✅ Multi-tenant SaaS architecture
- ✅ Two portals: HR/Admin & Employee
- ✅ Real-time chat, audio & video calling
- ✅ Meetings (instant & scheduled)
- ✅ Global rules & company-specific overrides
- ✅ Role & permission management
- ✅ AI Resume Scanning & Parsing
- ✅ AI HR Assistant Chatbot
- ✅ AI Meeting Assistant
- ✅ n8n Automation Integration
- ✅ Attendance, Leave, Payroll management

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, Sequelize ORM
- **Database**: PostgreSQL
- **Frontend**: React + TypeScript
- **Realtime**: Socket.IO + WebRTC
- **Automation**: n8n (self-hosted)
- **AI**: LLM integration for resume parsing, meeting assistant, chatbot
- **Auth**: JWT (Access + Refresh tokens)

## 📁 Project Structure

```
HRMS/
├── backend/              # Node.js + Express backend
│   ├── config/          # Database & app configuration
│   ├── controllers/      # Request handlers
│   ├── middleware/      # Auth, permissions, company isolation
│   ├── models/          # Sequelize models (18+ tables)
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic (AI, automation, rules)
│   ├── socket/          # Socket.IO handlers
│   ├── database/        # Migrations & seeds
│   └── scripts/         # Setup scripts
├── frontend/
│   ├── hr-portal/        # HR/Admin Portal (React + TypeScript)
│   └── employee-portal/  # Employee Portal (React + TypeScript)
└── docs/                # Documentation files
```

## 🚀 Quick Start

See [QUICK_START.md](./QUICK_START.md) for a 5-minute setup guide.

### Basic Setup

1. **Install Dependencies:**
```bash
# Root
npm install

# Backend
cd backend && npm install && cd ..

# HR Portal
cd frontend/hr-portal && npm install && cd ../..

# Employee Portal
cd frontend/employee-portal && npm install && cd ../..
```

2. **Set Up Database:**
```bash
# Create PostgreSQL database
psql -U postgres
CREATE DATABASE hrms_db;
\q

# Configure environment
cd backend
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
npx sequelize-cli db:migrate

# Seed initial data
npx sequelize-cli db:seed:all
```

3. **Start Servers:**
```bash
# Terminal 1: Backend (http://localhost:5000)
cd backend && npm run dev

# Terminal 2: HR Portal (http://localhost:3000)
cd frontend/hr-portal && npm start

# Terminal 3: Employee Portal (http://localhost:3001)
cd frontend/employee-portal && npm start
```

## 📚 Documentation

- **[QUICK_START.md](./QUICK_START.md)** - Get started in 5 minutes
- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Detailed database setup guide
- **[SETUP.md](./SETUP.md)** - Complete setup instructions
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture & design
- **[README.md](./README.md)** - This file

## 🔑 Default Roles

- **SUPER_ADMIN** - Full system access
- **COMPANY_ADMIN** - Company-level administration
- **HR** - Human resources management
- **MANAGER** - Department management
- **EMPLOYEE** - Regular employee access

## 🔌 API Endpoints

All API endpoints are prefixed with `/api/`:

- `/api/auth` - Authentication
- `/api/companies` - Company management
- `/api/users` - User management
- `/api/rules` - Rules engine
- `/api/roles` - Role & permission management
- `/api/attendance` - Attendance tracking
- `/api/leaves` - Leave management
- `/api/payroll` - Payroll management
- `/api/chat` - Chat system
- `/api/calls` - Call management
- `/api/meetings` - Meeting management
- `/api/candidates` - Candidate management
- `/api/ai` - AI services
- `/api/automation` - n8n automation
- `/api/notifications` - Notifications

## 🗄️ Database

The system uses PostgreSQL with 21+ tables including:
- Multi-tenant company isolation
- User & role management
- Attendance, leaves, payroll
- Real-time messaging & calls
- Meeting management
- AI logs & workflow logs
- Candidate & resume management

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed setup.

## 🔒 Security Features

- JWT authentication (access + refresh tokens)
- Role-based access control (RBAC)
- Company data isolation
- Password hashing (bcrypt)
- Rate limiting
- Input validation
- SQL injection protection
- XSS protection

## 🤖 AI Features

- **Resume Parsing**: Upload PDF/DOC resumes, extract candidate data
- **HR Chatbot**: Context-aware assistant for HR questions
- **Meeting Assistant**: Transcribe, summarize, extract action items

## 🔄 Automation

- n8n workflow integration
- Resume upload automation
- Employee onboarding workflows
- Leave approval automation
- Payroll processing triggers
- Meeting reminders

## 📱 Frontend Applications

### HR Portal (`http://localhost:3000`)
- Dashboard with analytics
- Employee management
- Attendance tracking
- Leave approvals
- Payroll management
- Candidate management
- Company settings
- Chat, calls, meetings

### Employee Portal (`http://localhost:3001`)
- Personal dashboard
- Profile management
- Attendance (check-in/check-out)
- Leave requests
- Payslip viewing
- Chat with colleagues
- Audio/video calls
- Meeting participation

## 🛠️ Development

### Backend
```bash
cd backend
npm run dev        # Start development server
npm run migrate    # Run migrations
npm run seed       # Seed data
```

### Frontend
```bash
cd frontend/hr-portal
npm start          # Start HR portal

cd frontend/employee-portal
npm start          # Start Employee portal
```

## 📝 Environment Variables

See `.env.example` files in each directory:
- `backend/.env.example` - Backend configuration
- `frontend/hr-portal/.env.example` - HR Portal config
- `frontend/employee-portal/.env.example` - Employee Portal config

## 🚢 Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Build frontend applications
3. Use PM2 for process management
4. Configure Nginx reverse proxy
5. Set up SSL certificates
6. Configure database backups
7. Set up Redis for sessions/queues

## 📄 License

ISC

## 👥 Contributing

This is an enterprise-level SaaS HRMS system. For production use, ensure:
- Proper security configuration
- Database backups
- Monitoring & logging
- Scalability planning
- Compliance with data protection regulations

