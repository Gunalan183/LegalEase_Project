# LegalEase Development Guide

Quick reference guide for developers working on the LegalEase project.

## 🏗️ Project Architecture

### Frontend Architecture (React)
```
src/
├── assets/          # Images, fonts, static files
├── components/      # Reusable UI components
├── pages/          # Page components by role
│   ├── auth/       # Login, Register
│   ├── public/     # Home, About, Contact
│   ├── client/     # Client dashboard and features
│   ├── lawyer/     # Lawyer dashboard and features
│   └── admin/      # Admin dashboard and features
├── layouts/        # Layout wrappers (MainLayout, DashboardLayout)
├── context/        # React Context for global state
├── hooks/          # Custom React hooks
├── services/       # API service functions
├── utils/          # Helper functions
├── App.jsx         # Main App component
└── main.jsx        # Entry point
```

### Backend Architecture (Express)
```
backend/
├── config/         # Configuration files (database, etc.)
├── controllers/    # Request handlers
├── middleware/     # Custom middleware (auth, error handling)
├── models/         # Mongoose schemas
├── routes/         # API route definitions
├── services/       # Business logic
├── utils/          # Helper functions
├── validators/     # Input validation schemas
├── uploads/        # Temporary file uploads
└── server.js       # Express app entry point
```

## 🎨 Design System

### Colors (Tailwind)
- **Navy**: `navy-50` to `navy-900` (Primary brand color)
- **Gold**: `gold-50` to `gold-900` (Accent color)
- **Primary**: `primary-50` to `primary-900` (Indigo)

### Common CSS Classes
```css
.btn-primary      /* Navy button */
.btn-secondary    /* White button with navy border */
.card             /* White card with shadow */
.input-field      /* Styled input field */
```

### Component Patterns
```jsx
// Button
<button className="btn-primary">Click Me</button>

// Card
<div className="card">
  <h2>Title</h2>
  <p>Content</p>
</div>

// Input
<input type="text" className="input-field" placeholder="Enter text" />
```

## 🔌 API Structure

### Standard Response Format
```javascript
// Success Response
{
  success: true,
  message: "Operation completed successfully",
  data: { ... }
}

// Error Response
{
  success: false,
  message: "Error message",
  error: "Detailed error info"
}
```

### API Endpoint Convention
```
/api/auth/*          # Authentication endpoints
/api/users/*         # User management
/api/lawyers/*       # Lawyer profiles
/api/appointments/*  # Appointments
/api/cases/*         # Case tracking
/api/articles/*      # Legal articles
/api/documents/*     # Document management
/api/admin/*         # Admin functions
```

## 🔐 Authentication Flow

### Registration
1. User submits registration form
2. Validate input (email, password strength)
3. Hash password with bcrypt
4. Create user in database
5. Generate JWT token
6. Send token in response

### Login
1. User submits credentials
2. Find user by email
3. Compare password with bcrypt
4. Generate JWT token
5. Send token in response

### Protected Routes (Backend)
```javascript
import { protect } from '../middleware/auth.js';

router.get('/profile', protect, getUserProfile);
```

### Protected Routes (Frontend)
```jsx
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

## 📝 Database Models

### User Model Fields
- fullName, email, phone, password
- role (client, lawyer, admin)
- isVerified, isActive
- timestamps

### Lawyer Model Fields
- userId (reference)
- specialization, experience, barCouncilNumber
- consultationFee, availability
- isVerified (admin approval)

### Appointment Model Fields
- clientId, lawyerId
- appointmentDate, timeSlot
- status (pending, approved, rejected, completed)
- consultationReason

### Case Model Fields
- caseId (unique), title, description
- clientId, lawyerId
- status (registered, in_progress, resolved, closed)
- filingDate, nextHearingDate

## 🛠️ Common Development Tasks

### Create a New Model
```javascript
// backend/models/ModelName.js
import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  field: {
    type: String,
    required: [true, 'Field is required']
  }
}, { timestamps: true });

export default mongoose.model('ModelName', schema);
```

### Create a New Controller
```javascript
// backend/controllers/controllerName.js
export const functionName = async (req, res) => {
  try {
    // Business logic here
    
    res.status(200).json({
      success: true,
      message: 'Success',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
```

### Create a New Route
```javascript
// backend/routes/routeName.js
import express from 'express';
import { functionName } from '../controllers/controllerName.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, functionName);

export default router;
```

### Create API Service (Frontend)
```javascript
// frontend/src/services/apiService.js
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export const fetchData = async () => {
  const response = await axios.get(`${API_URL}/endpoint`);
  return response.data;
};
```

### Create a Component
```jsx
// frontend/src/components/ComponentName.jsx
import React from 'react';

const ComponentName = ({ prop1, prop2 }) => {
  return (
    <div className="card">
      <h2>{prop1}</h2>
      <p>{prop2}</p>
    </div>
  );
};

export default ComponentName;
```

## 🧪 Testing Checklist

### Before Committing Code
- [ ] No console.log statements
- [ ] No unused imports
- [ ] Error handling implemented
- [ ] Loading states handled
- [ ] Input validation added
- [ ] Responsive design checked
- [ ] No hardcoded values
- [ ] Environment variables used

### API Testing
- [ ] Test with valid data
- [ ] Test with invalid data
- [ ] Test authentication required
- [ ] Test authorization (roles)
- [ ] Test error responses

### UI Testing
- [ ] Desktop view (1920px)
- [ ] Tablet view (768px)
- [ ] Mobile view (375px)
- [ ] Form validation works
- [ ] Loading spinners show
- [ ] Error messages display

## 🚨 Common Pitfalls to Avoid

### Backend
- ❌ Not validating input data
- ❌ Exposing sensitive data in responses
- ❌ Not handling errors properly
- ❌ Hardcoding secrets in code
- ❌ Not checking user authorization
- ❌ Forgetting to hash passwords
- ❌ Not sanitizing user input

### Frontend
- ❌ Not handling loading states
- ❌ Not showing error messages to users
- ❌ Storing sensitive data in localStorage
- ❌ Not validating forms before submission
- ❌ Hardcoding API URLs
- ❌ Not making responsive designs
- ❌ Forgetting to cleanup useEffect

## 📦 Useful Code Snippets

### Async Error Handler Wrapper
```javascript
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Usage
export const getUser = asyncHandler(async (req, res) => {
  // No try-catch needed
  const user = await User.findById(req.params.id);
  res.json({ success: true, data: user });
});
```

### Authentication Middleware
```javascript
import jwt from 'jsonwebtoken';

export const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token invalid'
    });
  }
};
```

### Role-Based Authorization
```javascript
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this resource'
      });
    }
    next();
  };
};

// Usage
router.delete('/user/:id', protect, authorize('admin'), deleteUser);
```

### React Custom Hook - useAuth
```javascript
import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        // Fetch user data
        // Set user state
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  return { user, loading };
};
```

## 🔄 Git Workflow

### Branch Naming
- `feature/feature-name` - New features
- `fix/bug-name` - Bug fixes
- `docs/doc-name` - Documentation
- `refactor/what-changed` - Code refactoring

### Commit Messages
```
feat: Add user authentication
fix: Resolve login button not working
docs: Update README with setup instructions
style: Format code with prettier
refactor: Simplify appointment booking logic
test: Add tests for user controller
```

### Before Pushing
```bash
# Check status
git status

# Add specific files (not git add .)
git add file1 file2

# Commit with descriptive message
git commit -m "feat: Add appointment booking feature"

# Push to your branch
git push origin your-branch-name
```

## 📚 Useful Resources

### Documentation
- **React**: https://react.dev
- **Express**: https://expressjs.com
- **MongoDB**: https://docs.mongodb.com
- **Mongoose**: https://mongoosejs.com
- **Tailwind CSS**: https://tailwindcss.com

### Tools
- **Postman**: API testing
- **MongoDB Compass**: Database GUI
- **React DevTools**: Browser extension
- **VS Code Extensions**:
  - ESLint
  - Prettier
  - ES7+ React/Redux snippets
  - Tailwind CSS IntelliSense

## 🎯 Development Workflow

### Starting Development Session
1. Pull latest changes: `git pull origin main`
2. Start MongoDB (if local)
3. Start backend: `cd backend && npm run dev`
4. Start frontend: `cd frontend && npm run dev`
5. Open browser to http://localhost:5173

### Ending Development Session
1. Commit your changes
2. Push to your branch
3. Stop frontend (Ctrl+C)
4. Stop backend (Ctrl+C)
5. Stop MongoDB (if local)

---

## 💡 Tips for Success

1. **Read Before Coding**: Understand the requirements fully
2. **Plan First**: Sketch out the logic before coding
3. **Test Often**: Don't wait until everything is done
4. **Ask Questions**: Better to ask than to assume
5. **Keep It Simple**: Don't over-engineer solutions
6. **Document**: Comment complex logic
7. **Version Control**: Commit frequently with clear messages
8. **Code Review**: Review your own code before pushing

---

**Last Updated**: December 10, 2026  
**For**: LegalEase Development Team
