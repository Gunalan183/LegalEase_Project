# LegalEase - Legal Information & Management Portal

A comprehensive MERN stack application for legal information and lawyer-client management.

## 🚀 Features

### Authentication
- **OTP-based Authentication** - Secure email OTP for registration and login
- **Multi-role System** - Support for Clients, Lawyers, and Admins
- **JWT Token Management** - Secure session handling

### For Clients
- Browse verified lawyers by specialization
- Book appointments with lawyers
- View appointment history and status
- Access legal articles and resources

### For Lawyers
- Complete profile management with verification
- Upload credentials (Bar Council Certificate, etc.)
- Manage appointments and schedules
- Track client interactions
- View earnings and statistics

### For Admins
- **User Management** - View, activate/deactivate, and manage all users
- **Lawyer Verification** - Review and verify lawyer credentials
- **Appointment Monitoring** - Track all appointments across the platform
- **Article Management** - Create, edit, publish, and manage legal articles
- **Dashboard Analytics** - Real-time statistics and system health monitoring

### Content Management
- Legal articles with rich text editor
- Category-based article organization
- Article publishing workflow
- View tracking and engagement metrics

## 🛠️ Technology Stack

### Frontend
- **React** (Vite) - Fast and modern UI development
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Lucide Icons** - Beautiful icons
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Nodemailer** - Email service
- **Cloudinary** - File storage
- **Multer** - File upload handling

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Gmail account for sending OTPs
- Cloudinary account for file storage

### Environment Variables

Create `.env` file in the `backend` directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Gmail App Password)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

# Frontend
FRONTEND_URL=http://localhost:5173
```

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/Gunalan183/LegalEase_Project.git
   cd LegalEase_Project
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Seed Admin User**
   ```bash
   cd ../backend
   node seedAdmin.js
   ```
   Default admin credentials:
   - Email: `admin@legalease.com`
   - Use OTP sent to console

5. **Run Backend Server**
   ```bash
   npm run dev
   ```
   Backend runs on http://localhost:5000

6. **Run Frontend Development Server**
   ```bash
   cd ../frontend
   npm run dev
   ```
   Frontend runs on http://localhost:5173

## 📱 Application Structure

```
LegalEase/
├── backend/
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── utils/            # Helper functions
│   ├── validators/       # Input validation
│   └── server.js         # Entry point
│
└── frontend/
    ├── public/           # Static assets
    └── src/
        ├── components/   # Reusable components
        ├── context/      # React context
        ├── pages/        # Page components
        ├── services/     # API services
        └── App.jsx       # Main app component
```

## 🔐 User Roles

### Client
- Register and login
- Browse lawyers
- Book appointments
- Read articles

### Lawyer
- Complete profile verification
- Upload credentials
- Manage appointments
- View statistics

### Admin
- Verify lawyers
- Manage users
- Monitor appointments
- Publish articles
- System analytics

## 📧 Gmail App Password Setup

1. Enable 2-Step Verification on your Google account
2. Go to https://myaccount.google.com/apppasswords
3. Create an App Password for "Mail"
4. Use this password in your `.env` file

## 🔧 Useful Scripts

### Backend
```bash
npm run dev          # Start development server with nodemon
npm start            # Start production server
node seedAdmin.js    # Create admin user
node testEmail.js    # Test email service
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register/send-otp` - Send registration OTP
- `POST /api/auth/register/verify-otp` - Verify OTP and register
- `POST /api/auth/login/send-otp` - Send login OTP
- `POST /api/auth/login/verify-otp` - Verify OTP and login
- `GET /api/auth/me` - Get current user

### Lawyers
- `GET /api/lawyers` - Get all verified lawyers
- `GET /api/lawyers/:id` - Get lawyer by ID
- `PUT /api/lawyers/profile` - Update lawyer profile
- `POST /api/lawyers/documents` - Upload verification documents
- `DELETE /api/lawyers/documents/:docId` - Delete document

### Appointments
- `POST /api/appointments` - Create appointment
- `GET /api/appointments/client` - Get client appointments
- `GET /api/appointments/lawyer` - Get lawyer appointments
- `PATCH /api/appointments/:id/status` - Update appointment status

### Admin
- `GET /api/admin/users/stats` - Get user statistics
- `GET /api/admin/users` - Get all users
- `PATCH /api/admin/users/:id/status` - Toggle user status
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/lawyers` - Get all lawyers (all statuses)
- `GET /api/admin/appointments/stats` - Get appointment statistics
- `GET /api/admin/appointments` - Get all appointments

### Articles
- `GET /api/articles` - Get published articles
- `GET /api/articles/:id` - Get article by ID
- `GET /api/articles/admin/all` - Get all articles (admin)
- `POST /api/articles/admin/create` - Create article (admin)
- `PUT /api/articles/admin/:id` - Update article (admin)
- `PATCH /api/articles/admin/:id/status` - Toggle article status (admin)
- `DELETE /api/articles/admin/:id` - Delete article (admin)

## 📝 Project Status

### Completed Phases
- ✅ Phase 1: Project Setup
- ✅ Phase 2: Authentication System (OTP-based)
- ✅ Phase 3: Public Pages (Home, About, Contact, Services)
- ✅ Phase 4: Lawyer Management & Verification
- ✅ Phase 5: Appointment System
- ✅ Admin Dashboard (User, Lawyer, Appointment, Article Management)

### Upcoming Phases
- 🔄 Phase 6: Payment Integration
- 🔄 Phase 7: Real-time Chat
- 🔄 Phase 8: Notifications
- 🔄 Phase 9: Advanced Analytics
- 🔄 Phase 10: Testing & Deployment

## 🤝 Contributing

This is a final year project. Contributions, issues, and feature requests are welcome!

## 📄 License

This project is for educational purposes.

## 👥 Team

**Developer:** Gunalan  
**Project Type:** Final Year Project  
**Institution:** [Your Institution Name]

## 📞 Contact

For any queries, please reach out to:
- Email: cropmind4@gmail.com
- GitHub: [@Gunalan183](https://github.com/Gunalan183)

---

Made with ❤️ for legal professionals and their clients
