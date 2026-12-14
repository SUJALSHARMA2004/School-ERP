# Enterprise School ERP Management System

A production-ready, highly modular, scalable, and secure School ERP platform engineered for Indian educational institutions (CBSE, ICSE, State Boards, and International Baccalaureate).

---

## 🏫 Key Highlights

- **Multi-Tenant & Multi-Branch Architecture**: Seamlessly manages multiple campuses (e.g. Main HQ Campus & Regional Branches) under a unified trust with isolated data boundaries.
- **Indian Board Compliance**:
  - **CBSE CCE Format**: Continuous & Comprehensive Evaluation with 9-point grading scale (A1 to E2), Term 1, Half-Yearly, Pre-Boards, and Annual marksheets.
  - **ICSE & State Board Weightages**: Theory, practicals, internal evaluations, and percentage-to-grade mapping.
  - **Indian Financial Year & Localization**: April 1 to March 31 financial year cycling, UPI / Razorpay payment gateway integration, GST-ready fee invoicing, and PF/ESI/TDS payroll deductions.
- **21 Dedicated User Roles**: Granular Role-Based Access Control (RBAC) enforced on backend APIs for:
  1. Super Admin
  2. School Owner / Management
  3. Principal
  4. Vice Principal
  5. Admin Staff
  6. Admission Officer
  7. Accountant
  8. HR Manager
  9. Teacher
  10. Student
  11. Parent / Guardian
  12. Examination Controller
  13. Librarian
  14. Transport Manager
  15. Bus Driver
  16. Hostel Warden
  17. School Nurse
  18. Counselor
  19. Receptionist
  20. Inventory Manager
  21. IT Administrator

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, Recharts, Framer Motion, Axios |
| **Backend** | Node.js, Express.js, JWT, bcryptjs, Helmet, Morgan, Rate Limiting, CORS |
| **Persistence** | MongoDB with Mongoose + High-Performance Persistent Embedded Document Storage (auto-failover) |
| **Security** | Defense-in-depth RBAC, Account Lockout Shield, Multi-Tenant Boundary Interceptors, Audit Logging |

---

## 🔑 Default Credentials & One-Click Personas

| Role | Email | Password | Primary Console Focus |
|---|---|---|---|
| **Super Admin** | `superadmin@schoolerp.in` | `Admin@123` | Institutional Master Console, Telemetry, Multi-Branch, Audit Logs |
| **School Owner** | `owner@schoolerp.in` | `Admin@123` | High-level financial analytics, revenue, recruitment approvals |
| **Principal** | `principal@schoolerp.in` | `Admin@123` | School-wide approvals, staff reviews, notices, academic leadership |
| **Teacher** | `teacher@schoolerp.in` | `Teacher@123` | Class registers, MP Board marks entry, homework, student remarks |
| **Student** | `student@schoolerp.in` | `Student@123` | Digital ID card, timetable, online LMS, exam results, report cards |
| **Parent** | `parent@schoolerp.in` | `Parent@123` | Multi-child switcher, fee dues, attendance tracking, report cards |
| **Accountant** | `accountant@schoolerp.in` | `Admin@123` | Tuition invoicing, payments, receipts, balance ledgers |

> 💡 **Instant Role Switcher**: When logged into the web portal, users can instantly test and simulate any of the 21 user personas using the dropdown in the sidebar!

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- Node.js >= 18.x
- npm >= 9.x
- (Optional) MongoDB daemon running on `mongodb://127.0.0.1:27017`

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..
```

### 3. Environment Configuration
Create or review `.env` in both root and `server/`:
```ini
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/school_erp_db
JWT_SECRET=super_secure_school_erp_jwt_secret_key_2026_xyz!@#
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=super_secure_refresh_key_school_erp_2026_abc$%^
CLIENT_ORIGIN=http://localhost:5173
```

### 4. Seed Database & Run Verification Tests
```bash
# Run unit & security verification test
node server/test/phase1.test.js

# Run integrated HTTP API tests
node server/test/api.test.js
```

### 5. Launch the Platform
```bash
# Terminal 1: Launch Backend API Server
npm run server

# Terminal 2: Launch Frontend Single Page Application
npm run dev
```

- **Frontend Application**: `http://localhost:5173`
- **Backend API Gateway**: `http://localhost:5000`
- **API Health Check**: `http://localhost:5000/api/health`

---

## 📡 Core API Endpoints (Phase 1)

### Authentication (`/api/auth`)
- `POST /api/auth/login` - Authenticate user credentials, check lockout, generate JWT & refresh token
- `GET /api/auth/me` - Get profile of authenticated user, permissions, and institution scope
- `POST /api/auth/switch-demo-role` - Instant live role simulation switcher across all 21 roles
- `POST /api/auth/logout` - Invalidate session & record security audit log

### Super Admin & Institution Command (`/api/superadmin`)
- `GET /api/superadmin/dashboard-summary` - Comprehensive KPIs (students, staff, attendance, fee collection, revenue trends, exam schedules)
- `GET /api/superadmin/schools` - List educational institutions
- `POST /api/superadmin/schools` - Register new institution with CBSE/ICSE board config
- `PUT /api/superadmin/schools/:id` - Update institution branding, address & affiliation
- `GET /api/superadmin/branches` - Multi-campus branch list
- `POST /api/superadmin/branches` - Add new campus branch to institution
- `GET /api/superadmin/audit-logs` - Query security and compliance audit records with filters
- `POST /api/superadmin/toggle-module` - Dynamically enable or disable departmental modules
- `GET /api/superadmin/database-stats` - Database storage metrics, health & backup telemetry

