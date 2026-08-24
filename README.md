# DCBL Portal - Learning Management System

A centralized, web-based Learning Management Portal for organizational training, competency development, and knowledge sharing.

## Features

- **Three Roles**: Trainee, Trainer, Admin with role-based access control
- **Authentication**: JWT-based with access/refresh tokens, password reset
- **Course Management**: Create, browse, enroll, track progress
- **Assessments**: MCQ questionnaires with deadlines and auto-grading
- **Trainer Library**: Upload videos, presentations, and documents
- **Feedback System**: Course ratings and comments
- **Certifications**: Auto-generated PDF certificates
- **Competency Matching**: Match trainers to courses by subject expertise
- **Admin Dashboard**: Analytics, user management, announcements
- **Responsive Design**: Works on mobile, tablet, and desktop

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| State Management | TanStack Query + React Context |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Backend | Node.js + Express |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |
| File Storage | Cloudinary |
| PDF Generation | pdf-lib |

## Project Structure

```
dcbl-portal/
├── client/          # React frontend
│   └── src/
│       ├── api/     # Axios instance
│       ├── components/
│       ├── context/ # AuthContext
│       ├── hooks/   # React Query hooks
│       ├── pages/
│       └── utils/
├── server/          # Express backend
│   └── src/
│       ├── config/  # DB, Cloudinary, Email
│       ├── controllers/
│       ├── middlewares/
│       ├── models/  # Mongoose schemas
│       ├── routes/
│       ├── services/ # Business logic
│       ├── validators/ # Zod schemas
│       └── utils/
└── docs/            # PRD, Architecture, Rules
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier)
- Cloudinary account (free tier)

### 1. Clone & Install

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Environment Variables

```bash
# Server
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secrets, Cloudinary keys

# Client
cp .env.example .env
```

### 3. Seed Admin Account

```bash
cd server
npm run seed
```

This creates an admin account:
- Email: admin@dcbl.com
- Password: Admin@123

### 4. Run Development Servers

```bash
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
cd client
npm run dev
```

Visit `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register (Trainee/Trainer)
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Course catalog (paginated, filterable)
- `GET /api/courses/:id` - Course details
- `POST /api/courses` - Create course (Admin)
- `PUT /api/courses/:id` - Update course (Admin)
- `DELETE /api/courses/:id` - Delete course (Admin)
- `POST /api/courses/:id/enroll` - Enroll in course (Trainee)
- `GET /api/courses/enrollments` - My enrollments

### Assessments
- `GET /api/assessments/course/:courseId` - Course assessments
- `POST /api/assessments` - Create assessment (Trainer)
- `GET /api/assessments/:id` - Get assessment (Trainee, no correct answers)
- `POST /api/assessments/:id/submit` - Submit assessment (Trainee)
- `GET /api/assessments/results/:id` - View results (Trainer/Admin)

### Resources
- `POST /api/resources` - Upload resource (Trainer)
- `GET /api/resources/course/:courseId` - Course resources
- `DELETE /api/resources/:id` - Delete resource (Trainer)

### Feedback
- `POST /api/feedback/course/:courseId` - Submit feedback (Trainee)
- `GET /api/feedback/course/:courseId` - View feedback (Trainer/Admin)

### Certificates
- `GET /api/certificates/mine` - My certificates
- `POST /api/certificates/issue/:traineeId/:courseId` - Issue certificate (Admin)

### Admin
- `GET /api/admin/stats/overview` - Dashboard stats
- `GET /api/admin/users` - All users
- `GET /api/admin/users/pending` - Pending approvals
- `PATCH /api/admin/users/:id/approve` - Approve user
- `PATCH /api/admin/users/:id/reject` - Reject user

### Announcements
- `GET /api/announcements` - Get announcements (filtered by role)
- `POST /api/announcements` - Create announcement (Admin)

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT with short-lived access tokens (15 min) + refresh tokens (7 days)
- Server-side role-based access control (never trust client)
- Input validation with Zod at route boundaries
- Rate limiting on auth endpoints
- Helmet security headers
- CORS configuration
- MCQ correct answers never sent to client before submission
- File upload size and type limits enforced server-side

## License

Internal use only.
