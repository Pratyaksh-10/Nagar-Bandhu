# CiviReport - Modern Civic Issue Reporting System 🏛️

A cutting-edge, full-stack web application for citizens to report civic issues and for authorities to manage them efficiently. Built with modern technologies and featuring a sleek, responsive design with dark mode support.

## ✨ Key Features

### 🎨 Modern UI/UX
- **Dark Mode Toggle** - Switch between light and dark themes seamlessly
- **Responsive Design** - Optimized for desktop, tablet, and mobile devices
- **Smooth Animations** - Powered by Framer Motion for delightful interactions
- **Modern Authentication** - Beautiful login/registration forms with real-time validation
- **Intuitive Navigation** - Clean, accessible interface following modern design principles

### 👤 For Citizens
- **Secure Registration/Login** - Separate first/last name fields with role selection
- **Issue Reporting** - Report civic problems with photo upload and GPS location
- **Real-time Tracking** - Monitor issue status from submission to resolution
- **Personal Dashboard** - View and manage all your reported issues
- **Instant Notifications** - Get updates when authorities respond

### 🏛️ For Authorities
- **Authority Dashboard** - Comprehensive overview of all civic issues
- **Issue Management** - Update status, assign teams, add resolution notes
- **Analytics & Reporting** - Track performance metrics and trends
- **Bulk Operations** - Handle multiple issues efficiently
- **Resolution Documentation** - Upload before/after photos and detailed responses

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 12+ (optional - uses mock database by default)

### Installation & Setup

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd civi-ai
   
   # Install backend dependencies
   cd backend && npm install
   
   # Install frontend dependencies  
   cd ../frontend && npm install
   ```

2. **Start development servers**
   ```bash
   # Option 1: Start both servers from root
   cd ..
   npm run dev
   
   # Option 2: Start individually
   # Backend (Terminal 1)
   cd backend && npm run dev
   
   # Frontend (Terminal 2)  
   cd frontend && npm run dev
   ```

3. **Access the application**
   - 🌐 Frontend: http://localhost:3000
   - 🔧 Backend API: http://localhost:5000
   - ✅ Health Check: http://localhost:5000/health

## 🗄️ Database Configuration

### Default: Mock Database
The app runs with an in-memory mock database by default - perfect for development and testing!

### Production: PostgreSQL Setup

#### Automated Setup (Recommended)
```bash
# Windows
setup-postgresql.bat

# Linux/macOS
chmod +x setup-postgresql.sh && ./setup-postgresql.sh
```

#### Manual Setup
1. **Install PostgreSQL** and create database:
   ```sql
   CREATE DATABASE civic_issues;
   CREATE USER civic_user WITH ENCRYPTED PASSWORD 'civic_password_2024';
   GRANT ALL PRIVILEGES ON DATABASE civic_issues TO civic_user;
   ```

2. **Configure environment** (backend/.env):
   ```env
   USE_POSTGRES=true
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=civic_issues
   DB_USER=civic_user
   DB_PASSWORD=civic_password_2024
   ```

3. **Initialize database**:
   ```bash
   cd backend
   npm run init-db
   npm run test-db  # Verify connection
   ```

## 🏗️ Architecture Overview

```
civi-ai/
├── 🎨 frontend/             # Next.js 14 + TypeScript
│   ├── src/app/            # App Router pages
│   ├── src/components/     # Reusable UI components
│   │   └── auth/           # Modern auth forms with dark mode
│   ├── src/lib/            # API client and utilities
│   └── src/providers/      # Context providers (Auth, Theme)
│
├── 🔧 backend/             # Node.js + Express API
│   ├── src/config/         # Database & app configuration
│   ├── src/middleware/     # Authentication & validation
│   ├── src/routes/         # RESTful API endpoints
│   └── scripts/            # Database setup utilities
│
├── 🗄️ database/            # PostgreSQL schemas
├── 📊 dashboard/           # Authority dashboard (planned)
├── 🤖 ai-services/         # AI categorization (planned)
└── 🔔 notification-service/ # Real-time notifications (planned)
```

## 💻 Technology Stack

### Frontend Technologies
| Technology | Purpose | Version |
|------------|---------|---------|
| **Next.js** | React framework with App Router | 14.x |
| **TypeScript** | Type-safe JavaScript | Latest |
| **Tailwind CSS** | Utility-first CSS framework | Latest |
| **Framer Motion** | Animation library | Latest |
| **React Hook Form** | Form handling with validation | Latest |
| **Lucide React** | Modern icon library | Latest |

### Backend Technologies  
| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | JavaScript runtime | 18+ |
| **Express.js** | Web application framework | Latest |
| **PostgreSQL** | Primary database | 12+ |
| **JWT** | Authentication tokens | Latest |
| **Bcrypt** | Password hashing | Latest |
| **Multer** | File upload handling | Latest |

## 📋 API Reference

### 🔐 Authentication
- `POST /api/auth/register` - User registration with first/last name
- `POST /api/auth/login` - Secure user login  
- `GET /api/auth/profile` - Get authenticated user profile
- `PUT /api/auth/profile` - Update user information

### 📝 Issue Management
- `GET /api/issues` - List all issues (paginated)
- `POST /api/issues` - Create new issue report
- `GET /api/issues/:id` - Get single issue details
- `PUT /api/issues/:id` - Update issue information
- `DELETE /api/issues/:id` - Remove issue (admin only)

### 👥 User Management
- `GET /api/users` - List all users (authority only)
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id/role` - Update user role (admin only)

### 🏛️ Authority Dashboard
- `GET /api/authority/dashboard` - Get dashboard statistics
- `GET /api/authority/issues` - Get issues assigned to authority
- `PUT /api/authority/issues/:id/status` - Update issue status
- `POST /api/authority/issues/:id/response` - Add authority response

### 📸 File Upload
- `POST /api/upload/issue-image` - Upload issue photograph
- `POST /api/upload/resolution-image` - Upload resolution proof
- `GET /api/upload/:filename` - Serve uploaded files

## 🎨 UI/UX Highlights

### Modern Authentication Experience
- **🌓 Dark Mode Toggle** - Seamless theme switching with system preference detection
- **✨ Animated Transitions** - Smooth micro-interactions throughout the interface
- **📱 Mobile-First Design** - Responsive layouts that work perfectly on all devices
- **🔒 Real-time Validation** - Instant feedback with beautiful error states
- **🎭 Role-Based UI** - Different interfaces for citizens vs authorities

### Enhanced Form Experience
- **👤 Separate Name Fields** - Professional first/last name collection
- **👁️ Password Visibility** - Toggle password visibility for better UX
- **📋 Smart Validation** - Context-aware validation with helpful error messages
- **🔄 Loading States** - Visual feedback for all async operations

## 🚀 Development Commands

### Backend Commands
```bash
cd backend

# Development
npm run dev          # Start with auto-reload
npm start           # Production mode

# Database
npm run init-db     # Initialize PostgreSQL schema
npm run test-db     # Test database connection

# Testing
npm test            # Run test suite
```

### Frontend Commands
```bash
cd frontend

# Development  
npm run dev         # Start development server
npm run build       # Build for production
npm start          # Start production server

# Code Quality
npm run lint       # Run ESLint
npm run type-check # TypeScript checking
```

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
# Database Configuration
USE_POSTGRES=false              # Toggle PostgreSQL/Mock DB
DB_HOST=localhost
DB_PORT=5432
DB_NAME=civic_issues
DB_USER=civic_user
DB_PASSWORD=civic_password_2024

# Security
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=CiviReport
```

## 🧪 Testing & Quality Assurance

### Test Coverage
- **Unit Tests** - Individual component and function testing
- **Integration Tests** - API endpoint and database integration
- **E2E Tests** - Full user workflow testing (planned)

### Quality Tools
- **ESLint** - Code linting and style enforcement
- **Prettier** - Code formatting
- **TypeScript** - Type checking and safety
- **Husky** - Pre-commit hooks (planned)

## 📱 Mobile Responsiveness

The application is fully responsive and provides an excellent experience across:
- 📱 **Mobile Phones** (320px - 768px)
- 📟 **Tablets** (768px - 1024px)  
- 💻 **Desktops** (1024px+)
- 🖥️ **Large Screens** (1440px+)

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt encryption for user passwords
- **Input Validation** - Joi-based request validation
- **CORS Protection** - Configured cross-origin resource sharing
- **Rate Limiting** - API endpoint protection against abuse
- **File Upload Security** - Safe file handling with type validation

## 🌍 Deployment Options

### Development
```bash
# Local development with hot reload
npm run dev
```

### Production  
```bash
# Build and start production servers
cd frontend && npm run build
cd ../backend && npm start
```

### Docker (Planned)
```bash
docker-compose up --build
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use conventional commit messages
- Add tests for new features
- Ensure responsive design
- Update documentation

## 🆘 Troubleshooting

### Common Issues & Solutions

**🔐 Authentication Issues**
```bash
# Clear browser storage
localStorage.clear()

# Check backend server
curl http://localhost:5000/health

# Verify JWT secret is set
grep JWT_SECRET backend/.env
```

**🗄️ Database Connection Problems**
```bash
# Test PostgreSQL connection
npm run test-db

# Fall back to mock database
# Set USE_POSTGRES=false in backend/.env

# Check PostgreSQL service
# Windows: services.msc → PostgreSQL
# Linux: sudo systemctl status postgresql
# macOS: brew services list | grep postgres
```

**🌐 Frontend Loading Issues**
```bash
# Check if both servers are running
netstat -an | findstr :3000  # Frontend
netstat -an | findstr :5000  # Backend

# Clear Next.js cache
cd frontend && rm -rf .next && npm run dev
```

## 📈 Roadmap

### Phase 1 (Current) ✅
- ✅ Modern authentication system with dark mode
- ✅ Responsive UI with Tailwind CSS
- ✅ PostgreSQL integration with mock fallback
- ✅ Basic issue reporting and management

### Phase 2 (In Progress) 🔄
- 🔄 Authority dashboard completion
- 🔄 Real-time notifications
- 🔄 Advanced issue filtering and search
- 🔄 File upload improvements

### Phase 3 (Planned) 📋
- 📋 AI-powered issue categorization
- 📋 Mobile app (React Native)
- 📋 Advanced analytics and reporting
- 📋 Multi-language internationalization
- 📋 Offline support with sync

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - For the amazing React framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Framer Motion** - For smooth animations
- **PostgreSQL** - For robust database management
- **Open Source Community** - For countless libraries and tools

---

<div align="center">

**🌟 Made with ❤️ for better civic engagement 🌟**

[Report Bug](../../issues) • [Request Feature](../../issues) • [Documentation](./docs/) • [Demo](http://localhost:3000)

</div>
