# HRMS SaaS Architecture

## System Overview

This is a multi-tenant SaaS HRMS system with AI features, automation, and real-time communication capabilities.

## Architecture Components

### Backend (Node.js + Express + Sequelize)

**Structure:**
```
backend/
├── config/          # Database & app configuration
├── controllers/     # Request handlers
├── middleware/      # Auth, permissions, company isolation
├── models/          # Sequelize models (database schema)
├── routes/          # API route definitions
├── services/        # Business logic (AI, automation, rules)
├── socket/          # Socket.IO handlers
├── utils/           # Utility functions (JWT, etc.)
└── database/        # Migrations & seeds
```

**Key Features:**
- Multi-tenant architecture with company isolation
- JWT authentication (access + refresh tokens)
- Role-based access control (RBAC)
- Global rules + company-specific overrides
- Real-time communication (Socket.IO)
- AI services integration
- n8n automation workflows
- File upload handling
- Rate limiting & security

### Database (PostgreSQL)

**Core Tables:**
- `companies` - Multi-tenant company data
- `users` - User accounts with company association
- `roles` & `permissions` - RBAC system
- `user_roles` & `role_permissions` - Many-to-many relationships
- `global_rules` & `company_rules` - Rules engine
- `attendances` - Attendance tracking
- `leaves` - Leave management
- `payrolls` - Payroll records
- `messages` - Chat messages
- `meetings` & `meeting_participants` - Meeting management
- `calls` - Call logs
- `candidates` & `resumes` - Recruitment
- `ai_logs` - AI service usage logs
- `meeting_summaries` - AI-generated meeting summaries
- `workflow_logs` - n8n automation execution logs
- `notifications` - User notifications

**Design Principles:**
- `company_id` on all tenant-specific tables
- Soft deletes (paranoid mode)
- UUID primary keys
- Proper indexing for performance
- JSONB for flexible data storage

### Frontend (React + TypeScript)

**Two Separate Portals:**

1. **HR/Admin Portal** (`frontend/hr-portal`)
   - Dashboard with analytics
   - Employee management
   - Attendance tracking
   - Leave approvals
   - Payroll management
   - Candidate management & resume scanning
   - Company settings & rules management
   - Role & permission management
   - Chat, calls, meetings
   - AI assistant

2. **Employee Portal** (`frontend/employee-portal`)
   - Personal dashboard
   - Profile management
   - Attendance (check-in/check-out)
   - Leave requests
   - Payslip viewing
   - Chat with colleagues
   - Audio/video calls
   - Meeting participation
   - AI HR assistant

## Authentication & Authorization

### JWT Strategy
- **Access Token**: Short-lived (15 minutes), contains user ID, company ID, roles
- **Refresh Token**: Long-lived (7 days), stored in database
- **Token Refresh**: Automatic via `/api/auth/refresh` endpoint

### Role-Based Access Control (RBAC)

**Roles:**
- `SUPER_ADMIN` - Full system access
- `COMPANY_ADMIN` - Company-level administration
- `HR` - Human resources management
- `MANAGER` - Department management
- `EMPLOYEE` - Regular employee access

**Permissions:**
- Granular permissions per module (company, user, attendance, leave, payroll, chat, call, meeting, candidate, rule, role)
- Permissions assigned to roles
- Users can have multiple roles
- Middleware enforces permissions at route level

### Company Isolation
- All queries filtered by `company_id`
- Middleware ensures users can only access their company's data
- SUPER_ADMIN can access all companies

## Rules Engine

### Global Rules
- Defined by SUPER_ADMIN
- Apply to all companies by default
- Categories: attendance, leave, payroll, meeting, chat, etc.

### Company Rules
- Company-specific overrides
- Can override global rules
- Managed by COMPANY_ADMIN/HR

### Rule Resolution
1. Check company rule (if exists and overrides global)
2. Check global rule
3. Return default value

## Real-Time Communication

### Socket.IO Events

**Chat:**
- `new_message` - New chat message
- `typing_start` / `typing_stop` - Typing indicators
- `join_conversation` / `leave_conversation` - Conversation rooms

**Calls:**
- `incoming_call` - Incoming call notification
- `call_signal` - WebRTC signaling
- `call_ended` - Call termination
- `join_call_room` / `leave_call_room` - Call rooms

**Meetings:**
- `meeting_started` / `meeting_ended` - Meeting lifecycle
- `meeting_signal` - WebRTC signaling for meetings
- `join_meeting` / `leave_meeting` - Meeting rooms

**Status:**
- `user_status` - Online/offline status updates

## AI Features

### 1. Resume Scanning & Parsing
- Upload PDF/DOC resume
- Extract: name, email, phone, skills, experience, education
- Score candidates based on job requirements
- Store parsed data in database
- Triggered via n8n workflow

### 2. HR Assistant Chatbot
- Context-aware responses
- Uses company rules for accurate answers
- Handles: leave policies, payroll questions, onboarding help
- Logs all interactions

### 3. Meeting Assistant
- Joins meetings automatically (if enabled)
- Transcribes audio (requires integration)
- Generates summaries with:
  - Key points
  - Action items
  - Decisions made
  - Next steps
- Stores summaries in database

## n8n Automation Integration

### Workflow Triggers
- Resume upload → Parse resume
- New employee → Onboarding workflow
- Leave request → Approval workflow
- Payroll creation → Processing workflow
- Meeting scheduled → Reminder workflow

### Webhook Communication
- Secure token-based authentication
- Company isolation in workflows
- Execution logs stored in database
- Error handling & retry logic

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user/company
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Companies
- `GET /api/companies` - List companies (SUPER_ADMIN)
- `GET /api/companies/:id` - Get company
- `PUT /api/companies/:id` - Update company
- `GET /api/companies/:id/settings` - Get settings
- `PUT /api/companies/:id/settings` - Update settings

### Users
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PUT /api/users/:id/roles` - Update user roles

### Rules
- `GET /api/rules` - Get all rules for company
- `GET /api/rules/:key` - Get specific rule
- `POST /api/rules` - Set company rule
- `PUT /api/rules/:key` - Update company rule
- `GET /api/rules/global/all` - Get all global rules (SUPER_ADMIN)
- `POST /api/rules/global` - Set global rule (SUPER_ADMIN)

### Attendance
- `POST /api/attendance/check-in` - Check in
- `POST /api/attendance/check-out` - Check out
- `GET /api/attendance` - List attendance records
- `GET /api/attendance/my-attendance` - Get my attendance

### Leaves
- `GET /api/leaves` - List leaves
- `GET /api/leaves/my-leaves` - Get my leaves
- `POST /api/leaves` - Create leave request
- `PUT /api/leaves/:id/approve` - Approve leave
- `PUT /api/leaves/:id/reject` - Reject leave

### Payroll
- `GET /api/payroll` - List payrolls
- `GET /api/payroll/my-payrolls` - Get my payrolls
- `POST /api/payroll` - Create payroll
- `PUT /api/payroll/:id/process` - Process payroll

### Chat
- `GET /api/chat/conversations` - Get conversations
- `GET /api/chat/conversations/:id/messages` - Get messages
- `POST /api/chat/messages` - Send message
- `PUT /api/chat/messages/:id/read` - Mark as read

### Calls
- `GET /api/calls` - List calls
- `GET /api/calls/my-calls` - Get my calls
- `POST /api/calls/initiate` - Initiate call
- `PUT /api/calls/:id/end` - End call

### Meetings
- `GET /api/meetings` - List meetings
- `GET /api/meetings/my-meetings` - Get my meetings
- `POST /api/meetings` - Create meeting
- `PUT /api/meetings/:id/start` - Start meeting
- `PUT /api/meetings/:id/end` - End meeting
- `GET /api/meetings/:id/summary` - Get meeting summary

### Candidates
- `GET /api/candidates` - List candidates
- `POST /api/candidates` - Create candidate
- `POST /api/candidates/:id/upload-resume` - Upload resume
- `PUT /api/candidates/:id/status` - Update status

### AI
- `POST /api/ai/chat` - Chat with HR assistant
- `POST /api/ai/meetings/:meetingId/summarize` - Summarize meeting
- `GET /api/ai/logs` - Get AI logs

### Automation
- `POST /api/automation/trigger/:workflowName` - Trigger workflow
- `GET /api/automation/logs` - Get workflow logs

### Notifications
- `GET /api/notifications` - Get notifications
- `GET /api/notifications/unread` - Get unread notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

## Security Features

- Helmet.js for security headers
- CORS configuration
- Rate limiting
- JWT token security
- Password hashing (bcrypt)
- Company data isolation
- Input validation (express-validator)
- SQL injection protection (Sequelize ORM)
- XSS protection
- File upload validation

## Scalability Considerations

- Horizontal scaling ready (stateless API)
- Redis for session management (optional)
- Queue system for async tasks (Bull)
- Database connection pooling
- Indexed database queries
- WebSocket scaling (Redis adapter)
- File storage (local or cloud)

## Deployment

### Development
- Backend: `http://localhost:5000`
- HR Portal: `http://localhost:3000`
- Employee Portal: `http://localhost:3001`

### Production
- Use PM2 for process management
- Nginx reverse proxy
- SSL certificates
- Database backups
- Environment variables
- Logging & monitoring

## Next Steps

1. Build frontend React applications
2. Implement WebRTC for calls/meetings
3. Set up Redis for queues
4. Configure n8n workflows
5. Set up AI service (OpenAI or custom)
6. Add comprehensive testing
7. Set up CI/CD pipeline
8. Production deployment

