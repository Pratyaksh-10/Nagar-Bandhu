# NagarBandhu - Civic Issue Reporting App

**"Spot. Report. Resolve"**

A comprehensive full-stack application for citizens to report civic issues and for authorities to manage and resolve them. NagarBandhu features a modern, stylish UI/UX with top-notch user experience, empowering communities to build better neighborhoods together.

## 🚀 GitHub Repository Setup

**To push this project to GitHub:**

1. Go to [GitHub](https://github.com) and create a new repository named "nagarbandhu"
2. Run these commands in your terminal:

```bash
git remote add origin https://github.com/YOUR_USERNAME/nagarbandhu.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## 🗺️ Google Maps Setup

**Important: Add your Google Maps API key to use the enhanced map features**

1. **Get Google Maps API Key:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable "Maps JavaScript API" 
   - Create API Key in "APIs & Services" → "Credentials"

2. **Configure API Key:**
   - Copy your API key
   - In `frontend/.env.local`, replace:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
   ```
   - For security, restrict your key to "Maps JavaScript API"

3. **API Key Restrictions (Recommended):**
   - HTTP referrers: `http://localhost:3001/*`, `https://yourdomain.com/*`
   - API restrictions: Select "Maps JavaScript API"

## 🌟 Features

### 👥 Citizen Features
- **Account/Login** (email, phone, or social login)
- **Report Issues** with photo upload and GPS auto-detection
- **Track Status** (Pending → In Progress → Resolved)
- **Issue History** with timestamps
- **Real-time Notifications** when authorities update status
- **Multi-language Support**
- **Offline Reporting** (upload when internet is available)

### 🏛️ Authority Features  
- **Role-based Authentication** (admin, staff, department-specific)
- **Dashboard View** with map and list views
- **Issue Management** - assign, update status, add resolution notes
- **Upload Resolution Proof** (before/after photos)
- **Analytics & Reports** - performance metrics, resolution times
- **Map Integration** with issue markers and filtering

### 🚀 Advanced Features
- **AI Categorization** - Auto-detect issue type from images (optional)
- **Priority Scoring** - Smart urgency assignment
- **Modern UI/UX** - Eye-catching design with smooth animations
- **Real-time Updates** - WebSocket notifications
- **Mobile Responsive** - Works perfectly on all devices

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js, PostgreSQL
- **Authentication**: JWT with secure cookie storage
- **File Upload**: Multer with Sharp image optimization
- **Maps**: OpenStreetMap with Leaflet.js
- **Notifications**: React Hot Toast, Email (SMTP)
- **Database**: PostgreSQL with optimized indexing
- **Deployment**: Ready for Vercel, Railway, or any cloud platform

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 12+
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd civi-ai
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database and service credentials
npm run dev
```

### 3. Database Setup
```bash
# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE civic_issues;"

# Run schema
psql -U postgres -d civic_issues -f ../database/schema.sql
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install --legacy-peer-deps
npm run dev
```

### 5. Access the Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/health

## 📂 Project Structure

```
civi-ai/
├── backend/           # Node.js/Express API
│   ├── src/
│   │   ├── routes/    # API routes (auth, issues, authority, upload)
│   │   ├── middleware/# Authentication & validation
│   │   └── config/    # Database configuration
│   └── package.json
├── frontend/          # Next.js React app (Citizens)
│   ├── src/
│   │   ├── app/       # Next.js 14 app router
│   │   ├── components/# Reusable UI components
│   │   ├── lib/       # API client and utilities
│   │   └── providers/ # Context providers (Auth, etc.)
│   └── package.json
├── dashboard/         # Authority dashboard (React)
├── database/          # PostgreSQL schema & migrations
├── ai-services/       # AI categorization service
└── notification-service/ # Push/email notifications
```

## 🔧 Configuration

### Backend Environment (.env)
```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/civic_issues
DB_HOST=localhost
DB_PORT=5432
DB_NAME=civic_issues
DB_USER=username
DB_PASSWORD=password

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# Email (SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Frontend Environment (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_MAP_TILES_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

## 🎨 UI/UX Highlights

- **Modern Design System** with consistent spacing, colors, and typography
- **Smooth Animations** using Framer Motion
- **Responsive Layout** that works on mobile, tablet, and desktop
- **Intuitive Navigation** with clear visual hierarchy
- **Accessibility** focused with proper ARIA labels and keyboard navigation
- **Real-time Feedback** with toast notifications and loading states
- **Dark/Light Mode Support** (coming soon)

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users/profile` - Get user profile

### Issues
- `GET /api/issues` - List issues (with filtering)
- `POST /api/issues` - Create new issue
- `GET /api/issues/:id` - Get issue details
- `PATCH /api/issues/:id/status` - Update issue status

### File Upload
- `POST /api/upload/issue-images/:issueId` - Upload issue photos
- `POST /api/upload/resolution-images/:issueId` - Upload resolution proof

### Authority Dashboard
- `GET /api/authority/dashboard` - Dashboard analytics
- `GET /api/authority/map-data` - Map data with filters
- `GET /api/authority/metrics` - Performance metrics

## 🔒 Security Features

- JWT-based authentication with secure httpOnly cookies
- Request rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- SQL injection protection with parameterized queries
- File upload security with type validation and size limits
- CORS protection with environment-specific origins
- Helmet.js security headers

## 🚀 Deployment

### Backend (Railway/Render)
1. Create new service
2. Connect GitHub repository
3. Set environment variables
4. Deploy from `backend` folder

### Frontend (Vercel/Netlify)
1. Connect GitHub repository  
2. Set build command: `cd frontend && npm run build`
3. Set environment variables
4. Deploy

### Database (Supabase/Railway)
1. Create PostgreSQL database
2. Run schema from `database/schema.sql`
3. Update connection strings in backend

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🌟 Demo Accounts

**Citizen Account:**
- Create new account via the registration form

**Authority Accounts** (pre-seeded):
- Email: `admin@city.gov` / Password: `password123`
- Email: `john.doe@city.gov` / Password: `password123`

---

**Built with ❤️ for communities everywhere**
