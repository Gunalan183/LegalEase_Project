# Getting Started with LegalEase

This guide will help you set up and run the LegalEase application for the first time.

## 📋 Prerequisites Checklist

Before you begin, make sure you have the following installed:

- [ ] **Node.js** (v18 or higher)
  - Download from: https://nodejs.org/
  - Verify installation: `node --version`

- [ ] **npm** (comes with Node.js)
  - Verify installation: `npm --version`

- [ ] **MongoDB** (Local or Atlas)
  - Option 1: Local MongoDB - https://www.mongodb.com/try/download/community
  - Option 2: MongoDB Atlas (Free cloud database) - https://www.mongodb.com/cloud/atlas
  - Verify local installation: `mongod --version`

- [ ] **Git** (optional, for version control)
  - Download from: https://git-scm.com/

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Configure Environment Variables

**Backend (.env):**
```bash
cd backend
# Copy the example file
copy .env.example .env

# Edit .env and update these values:
# - MONGODB_URI (see MongoDB setup below)
# - JWT_SECRET (any random string)
```

**Frontend (.env):**
```bash
cd frontend
# Copy the example file
copy .env.example .env

# The default values should work if backend runs on port 5000
```

### Step 3: Start MongoDB

**If using local MongoDB:**
```bash
# Windows (run in a separate terminal)
mongod

# Linux/Mac
sudo systemctl start mongod
```

**If using MongoDB Atlas:**
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster (free tier)
3. Click "Connect" > "Connect your application"
4. Copy the connection string
5. Update `MONGODB_URI` in backend/.env with your connection string
6. Replace `<password>` with your database password

### Step 4: Start the Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server is running on port 5000
📍 Environment: development
🌐 Health Check: http://localhost:5000/health
🔗 API Endpoint: http://localhost:5000/api
✅ MongoDB Connected: ...
```

### Step 5: Start the Frontend Server

**Open a NEW terminal window** and run:

```bash
cd frontend
npm run dev
```

You should see:
```
VITE v8.4.2  ready in XXX ms
➜  Local:   http://localhost:5173/
```

### Step 6: Open in Browser

Open your browser and go to: **http://localhost:5173**

You should see the LegalEase status page with:
- ✅ Frontend - Running
- ✅ Backend API - Connected
- ✅ Database - Connected

## 🎉 Success!

If you see all green status indicators, congratulations! Your development environment is ready.

---

## 🔧 Detailed Setup Instructions

### MongoDB Setup Options

#### Option 1: Local MongoDB (Recommended for Development)

**Windows:**
1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Run the installer (choose Complete installation)
3. MongoDB will start automatically as a Windows service
4. Use this connection string in .env:
   ```
   MONGODB_URI=mongodb://localhost:27017/legalease
   ```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# Start MongoDB
sudo systemctl start mongodb

# Enable auto-start
sudo systemctl enable mongodb
```

**Mac:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

#### Option 2: MongoDB Atlas (Cloud Database)

1. **Create Account:**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free

2. **Create Cluster:**
   - Click "Build a Database"
   - Choose "FREE" tier (M0 Sandbox)
   - Select a cloud provider and region
   - Click "Create Cluster"

3. **Create Database User:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Enter username and password
   - Set role to "Read and write to any database"
   - Click "Add User"

4. **Whitelist IP Address:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Click "Confirm"

5. **Get Connection String:**
   - Go to "Database" > "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Update .env file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/legalease?retryWrites=true&w=majority
   ```
   - Replace `username` and `password` with your credentials

### Environment Variables Explained

**Backend .env:**
```env
# Server Configuration
PORT=5000                              # Port for backend server
NODE_ENV=development                   # Environment mode

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/legalease  # Your MongoDB connection

# JWT Configuration
JWT_SECRET=your_secret_key_here        # Change this to a random string
JWT_EXPIRE=7d                          # Token expiration time

# Cloudinary Configuration (Optional for now - needed in Phase 8)
CLOUDINARY_CLOUD_NAME=                 # Leave empty for now
CLOUDINARY_API_KEY=                    # Leave empty for now
CLOUDINARY_API_SECRET=                 # Leave empty for now

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173     # Frontend URL
```

**Frontend .env:**
```env
VITE_API_URL=http://localhost:5000/api  # Backend API URL
```

---

## 🧪 Testing Your Setup

### Test Backend API

**Method 1: Using Browser**
- Open: http://localhost:5000/health
- You should see JSON with success message

**Method 2: Using Node Script**
```bash
cd backend
node test-api.js
```

**Method 3: Using curl (if available)**
```bash
curl http://localhost:5000/health
```

### Test Frontend

1. Open: http://localhost:5173
2. Check all status indicators are green
3. No errors in browser console

---

## ❌ Troubleshooting

### Backend won't start

**Problem:** Port 5000 already in use
```
Solution: Change PORT in backend/.env to 5001 or another free port
Also update VITE_API_URL in frontend/.env
```

**Problem:** MongoDB connection error
```
Solution 1: Make sure MongoDB is running
  - Windows: Check Windows Services for "MongoDB"
  - Linux/Mac: Run "sudo systemctl status mongod"

Solution 2: Check MONGODB_URI in .env is correct

Solution 3: If using Atlas, check:
  - Database user credentials are correct
  - IP whitelist includes your IP
  - Network connection is stable
```

**Problem:** Module not found errors
```
Solution: Delete node_modules and reinstall
  cd backend
  Remove-Item node_modules -Recurse -Force
  Remove-Item package-lock.json
  npm install
```

### Frontend won't start

**Problem:** Vite error or won't start
```
Solution: Clear cache and reinstall
  cd frontend
  Remove-Item node_modules -Recurse -Force
  Remove-Item package-lock.json
  npm install
```

**Problem:** Backend connection failed in browser
```
Solution 1: Make sure backend is running first
Solution 2: Check VITE_API_URL in frontend/.env
Solution 3: Check CORS settings in backend/server.js
```

**Problem:** Tailwind styles not loading
```
Solution: Restart the Vite dev server
  Press Ctrl+C to stop
  npm run dev to start again
```

### Database Issues

**Problem:** Cannot connect to local MongoDB
```
Solution 1: Check if MongoDB service is running
  Windows: services.msc → Look for "MongoDB"
  Linux: sudo systemctl status mongod

Solution 2: Try default connection:
  mongodb://localhost:27017/legalease
```

**Problem:** MongoDB Atlas connection timeout
```
Solution 1: Check internet connection
Solution 2: Verify IP whitelist in Atlas
Solution 3: Check if firewall is blocking connection
```

---

## 🎯 What's Next?

Once your setup is complete and all tests pass:

1. ✅ Read `PROJECT_PROGRESS.md` to understand current status
2. ✅ Ready for Phase 2: Database and Authentication
3. ✅ Say "NEXT PHASE" or "CONTINUE" to begin development

---

## 📞 Need Help?

1. Check this guide thoroughly
2. Review `PROJECT_PROGRESS.md`
3. Check `README.md`
4. Verify all prerequisites are installed
5. Make sure all services are running

---

## 🔑 Important Commands Reference

**Backend:**
```bash
npm run dev      # Start development server with auto-reload
npm start        # Start production server
node test-api.js # Test API endpoints
```

**Frontend:**
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

**MongoDB (Local):**
```bash
mongod                    # Start MongoDB server
mongo                     # Open MongoDB shell
mongosh                   # Open MongoDB shell (newer version)
```

---

**Setup Date**: December 10, 2026  
**Phase**: 1 - Project Initialization Complete ✅  
**Status**: Ready for Phase 2 Development 🚀
