# Phase 3 - Testing Guide

## ✅ What to Test

### 1. Backend Server
**Status:** Running on http://localhost:5000

**Test:**
```bash
# Health check
curl http://localhost:5000/health

# Or open in browser
http://localhost:5000/health
```

### 2. Frontend Application
**Status:** Running on http://localhost:5173

**Access:** Open http://localhost:5173 in your browser

---

## 🧪 Manual Testing Checklist

### Public Pages
- [ ] **Home Page** (/)
  - Hero section displays correctly
  - Stats section shows numbers
  - Features section displays 3 cards
  - How it works section visible
  - CTA section at bottom
  - All links work

- [ ] **About Page** (/about)
  - Mission and Vision cards display
  - Core Values section shows 3 values
  - Our Story section readable
  - Stats section displays

- [ ] **Contact Page** (/contact)
  - Contact info displays correctly
  - Contact form is functional
  - Form validation works
  - Submit shows success toast

### Navigation
- [ ] **Navbar**
  - Logo links to home
  - All menu items work (Home, Find Lawyers, Legal Articles, About, Contact)
  - Login button visible when not logged in
  - Get Started button visible when not logged in
  - Mobile menu works (toggle and links)

- [ ] **Footer**
  - All sections display correctly
  - Social media icons present
  - Quick links work
  - Copyright year is correct

### Authentication

#### Registration Flow
- [ ] Go to /register
- [ ] Role selection works (Client/Lawyer)
- [ ] All form fields visible
- [ ] Form validation works:
  - Empty fields show errors
  - Invalid email shows error
  - Phone must be 10 digits
  - Password must be strong (uppercase, lowercase, number)
  - Confirm password must match
  - Terms checkbox required
- [ ] Submit form with valid data
- [ ] Success toast appears
- [ ] Redirects to appropriate dashboard based on role
- [ ] User data stored in localStorage

#### Login Flow
- [ ] Go to /login
- [ ] Form displays correctly
- [ ] Try wrong credentials → Shows error toast
- [ ] Try correct credentials → Success
- [ ] Redirects to dashboard based on role
- [ ] User data stored in localStorage
- [ ] Remember me checkbox present

#### Logout Flow
- [ ] After login, profile dropdown appears in navbar
- [ ] Click profile dropdown
- [ ] Click Logout
- [ ] Success toast appears
- [ ] Redirected to home page
- [ ] Login button appears in navbar again

### Protected Routes
- [ ] Try accessing /client/dashboard without login → Redirects to login
- [ ] Try accessing /lawyer/dashboard without login → Redirects to login
- [ ] Try accessing /admin/dashboard without login → Redirects to login
- [ ] After login, access your role's dashboard → Shows "Coming Soon" message

### Responsive Design
- [ ] **Desktop (1920px)**
  - All pages look professional
  - Layout is well-spaced
  - No horizontal scroll

- [ ] **Tablet (768px)**
  - Layout adjusts properly
  - Cards stack appropriately
  - Navigation collapses to mobile menu

- [ ] **Mobile (375px)**
  - All content is readable
  - Buttons are tappable
  - Forms work correctly
  - Mobile menu functions

---

## 🎯 Test Users

### Admin User
```
Email: admin@legalease.com
Password: Admin@123
```

### Test Registration
Create new test accounts:
- As Client
- As Lawyer

---

## ✅ Expected Results

### Successful Registration
1. Form submits without errors
2. Green success toast appears
3. Redirects to dashboard:
   - Client → /client/dashboard
   - Lawyer → /lawyer/dashboard
4. Navbar shows user name and profile dropdown
5. Dashboard shows "Coming Soon" message

### Successful Login
1. Credentials validated
2. Green success toast appears
3. Redirects to appropriate dashboard
4. User can see profile dropdown
5. User can logout

### Failed Login
1. Red error toast appears
2. Stays on login page
3. Can try again

---

## 🔍 Check Browser Console

Open browser DevTools (F12) and check:
- [ ] No console errors
- [ ] API calls to http://localhost:5000/api/auth/* succeed
- [ ] Network tab shows 200 status codes
- [ ] No CORS errors

---

## 📊 API Endpoints Being Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/me` | GET | Get current user |
| `/api/auth/logout` | POST | User logout |

---

## 🐛 Common Issues & Solutions

### Issue: Backend not responding
**Solution:** 
```bash
cd backend
npm run dev
```

### Issue: Frontend not loading
**Solution:**
```bash
cd frontend
npm run dev
```

### Issue: CORS errors
**Solution:** Check backend CORS settings in server.js

### Issue: "token is not defined" errors
**Solution:** Make sure you're logged in first

### Issue: Routes not working
**Solution:** Check React Router DOM is installed and App.jsx has correct routes

---

## 🎨 UI/UX Checklist

- [ ] Color scheme is consistent (Navy, Gold, White)
- [ ] Buttons have hover effects
- [ ] Forms have proper spacing
- [ ] Cards have shadows and rounded corners
- [ ] Text is readable with good contrast
- [ ] Loading states show spinners
- [ ] Toasts appear for user feedback
- [ ] Icons are properly sized and aligned

---

## ✨ Bonus Tests

- [ ] Try refreshing page after login (should stay logged in)
- [ ] Try accessing protected routes with different roles
- [ ] Test "Remember me" checkbox behavior
- [ ] Test forgot password link (if implemented)
- [ ] Test back button navigation

---

**Testing Date:** December 10, 2026  
**Phase:** 3 - Public Website and UI  
**Status:** Ready for Testing ✅
