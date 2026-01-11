# HRMS SaaS Setup Guide

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Redis (optional, for queues)
- n8n (self-hosted, optional)

## Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials and other settings.

5. Create PostgreSQL database:
```sql
CREATE DATABASE hrms_db;
```

6. Run migrations:
```bash
npm run migrate
```

7. Seed initial data (roles and permissions):
```bash
npm run seed
```

8. Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

## Frontend Setup

### HR Portal

1. Navigate to HR portal:
```bash
cd frontend/hr-portal
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm start
```

The HR portal will run on `http://localhost:3000`

### Employee Portal

1. Navigate to Employee portal:
```bash
cd frontend/employee-portal
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm start
```

The Employee portal will run on `http://localhost:3001`

## Database Schema

The system uses the following main tables:
- `companies` - Multi-tenant company data
- `users` - User accounts
- `roles` & `permissions` - Role-based access control
- `global_rules` & `company_rules` - Rules engine
- `attendances` - Attendance tracking
- `leaves` - Leave management
- `payrolls` - Payroll records
- `messages` - Chat messages
- `meetings` - Meeting management
- `calls` - Call logs
- `candidates` & `resumes` - Recruitment
- `ai_logs` - AI service logs
- `meeting_summaries` - AI meeting summaries
- `workflow_logs` - n8n automation logs
- `notifications` - User notifications

## Default Roles

- **SUPER_ADMIN**: Full system access
- **COMPANY_ADMIN**: Company-level administration
- **HR**: Human resources management
- **MANAGER**: Department management
- **EMPLOYEE**: Regular employee access

## API Endpoints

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

## WebSocket Events

Socket.IO is used for real-time features:
- Chat messages
- Call signaling
- Meeting events
- Online/offline status
- Typing indicators

## n8n Integration

Configure n8n webhook URL in `.env`:
```
N8N_WEBHOOK_URL=http://localhost:5678/webhook
N8N_API_KEY=your_api_key
```

## AI Services

Configure OpenAI API key in `.env`:
```
OPENAI_API_KEY=your_openai_api_key
```

Or use external AI service:
```
AI_SERVICE_URL=http://localhost:8000
```

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Build frontend applications:
```bash
cd frontend/hr-portal && npm run build
cd ../employee-portal && npm run build
```
3. Use a process manager like PM2 for Node.js
4. Configure reverse proxy (Nginx) for frontend
5. Set up SSL certificates
6. Configure database backups
7. Set up Redis for session management and queues

