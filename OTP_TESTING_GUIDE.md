# OTP Authentication Testing Guide

## Overview
LegalEase now uses OTP-based email verification for both registration and login instead of passwords.

## Configuration
- **Email Service**: Gmail SMTP
- **Email**: eatbookand@gmail.com
- **OTP Length**: 6 digits
- **OTP Expiry**: 10 minutes
- **Resend Timer**: 60 seconds

## Servers
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173
- **Database**: MongoDB Atlas (Connected)

## Test Scenarios

### 1. Registration Flow (New User)

#### Steps:
1. Navigate to: http://localhost:5173/register
2. Select role: Client or Lawyer
3. Fill in the form:
   - Full Name: `Test User`
   - Email: `your-test-email@gmail.com`
   - Phone: `9876543210`
4. Check "I agree to Terms & Conditions"
5. Click "Send OTP"

**Expected Result:**
- Toast notification: "OTP sent to your email!"
- Page transitions to OTP verification step
- Email received with 6-digit OTP
- Resend timer starts at 60 seconds

#### OTP Verification:
6. Check email for OTP code
7. Enter the 6-digit OTP (auto-focuses to next input)
8. OTP verifies automatically when all 6 digits are entered

**Expected Result:**
- Toast notification: "Registration successful!"
- User is logged in with JWT token
- Redirects to dashboard based on role:
  - Client: `/client/dashboard`
  - Lawyer: `/lawyer/dashboard`

### 2. Login Flow (Existing User)

#### Steps:
1. Navigate to: http://localhost:5173/login
2. Enter email: `your-registered-email@gmail.com`
3. Click "Send OTP"

**Expected Result:**
- Toast notification: "OTP sent to your email!"
- Page transitions to OTP verification step
- Email received with 6-digit OTP
- Resend timer starts at 60 seconds

#### OTP Verification:
4. Check email for OTP code
5. Enter the 6-digit OTP

**Expected Result:**
- Toast notification: "Login successful!"
- User is logged in with JWT token
- Redirects to appropriate dashboard

### 3. Resend OTP

#### Steps:
1. During OTP verification step, wait for timer to reach 0
2. Click "Resend OTP"

**Expected Result:**
- Toast notification: "OTP resent successfully!"
- New OTP sent to email
- Timer resets to 60 seconds
- Previous OTP is invalidated

### 4. Edit Email (Back Button)

#### Steps:
1. During OTP verification step, click "Change email"

**Expected Result:**
- Returns to Step 1 (email/info entry)
- Timer is cleared
- Can edit information and resend

### 5. Error Handling

#### Invalid OTP:
- Enter wrong 6-digit code
- **Expected**: Toast error: "Invalid OTP"

#### Expired OTP:
- Wait 10+ minutes, then enter OTP
- **Expected**: Toast error: "OTP has expired. Please request a new one"

#### Duplicate Email (Registration):
- Try to register with existing email
- **Expected**: Toast error: "User with this email already exists"

#### Non-existent Email (Login):
- Try to login with unregistered email
- **Expected**: Toast error: "No account found with this email"

#### Invalid Email Format:
- Enter invalid email (e.g., "test@invalid")
- **Expected**: Error message: "Email is invalid"

#### Invalid Phone Number:
- Enter phone with less than 10 digits
- **Expected**: Error message: "Phone must be 10 digits"

## API Endpoints Used

### Registration:
```
POST /api/auth/register/send-otp
Body: { email, fullName, phone, role }
Response: { success: true, message: "OTP sent..." }

POST /api/auth/register/verify-otp
Body: { email, otp, fullName, phone, role }
Response: { success: true, token: "...", data: { user: {...} } }
```

### Login:
```
POST /api/auth/login/send-otp
Body: { email }
Response: { success: true, message: "OTP sent..." }

POST /api/auth/login/verify-otp
Body: { email, otp }
Response: { success: true, token: "...", data: { user: {...} } }
```

## Email Template

The OTP email includes:
- Subject: "LegalEase - Your OTP Code" (for registration/login)
- Professional HTML template with:
  - 6-digit OTP code (large, centered)
  - Validity period (10 minutes)
  - Security warning (don't share OTP)
  - LegalEase branding

## UI Features

### OTP Input Component:
- ✅ 6 individual digit inputs
- ✅ Auto-focus to next input on entry
- ✅ Auto-focus to previous on backspace
- ✅ Paste support (paste all 6 digits at once)
- ✅ Keyboard navigation (arrow keys)
- ✅ Disabled state during verification
- ✅ Visual feedback (focus rings, borders)

### User Experience:
- ✅ Loading states on all buttons
- ✅ Toast notifications for all actions
- ✅ 60-second resend countdown
- ✅ Back button to edit email
- ✅ Clear error messages
- ✅ Responsive design
- ✅ Existing navy/gold theme maintained

## Testing Checklist

- [ ] Register new client account
- [ ] Register new lawyer account
- [ ] Login with existing account
- [ ] Receive OTP emails in inbox
- [ ] Verify OTP successfully
- [ ] Test resend OTP functionality
- [ ] Test back button (edit email)
- [ ] Test invalid OTP error
- [ ] Test expired OTP error
- [ ] Test duplicate email error (registration)
- [ ] Test non-existent email error (login)
- [ ] Test email validation
- [ ] Test phone validation
- [ ] Test OTP paste functionality
- [ ] Test keyboard navigation
- [ ] Test on mobile viewport

## Troubleshooting

### OTP Email Not Received:
1. Check spam/junk folder
2. Verify email address is correct
3. Check backend logs for email sending errors
4. Verify Gmail SMTP credentials in `.env`

### Backend Error:
- Check terminal running `npm run dev` in backend folder
- Look for error messages in console
- Verify MongoDB connection

### Frontend Error:
- Check browser console for errors
- Verify frontend is running on port 5173
- Clear browser cache if needed

## Security Notes

- OTPs are hashed before storage (bcrypt)
- OTPs expire after 10 minutes
- Previous OTPs are deleted when new one is requested
- OTPs are single-use (deleted after verification)
- JWT tokens are stored in localStorage
- Tokens are sent in Authorization header for protected routes

## Next Steps

After successful OTP implementation:
1. Test admin login (may need to update admin seed script)
2. Continue with Phase 4 development
3. Consider adding rate limiting for OTP requests
4. Consider adding email verification for profile updates
