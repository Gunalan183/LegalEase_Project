# OTP-Based Authentication Implementation Plan

## Overview
Changing from password-based to OTP-based authentication for LegalEase.

---

## New Authentication Flow

### Registration Flow:
1. User enters: Full Name, Email, Phone Number, Role
2. System sends OTP to email
3. User enters OTP
4. System verifies OTP
5. Account created → Redirect to home/dashboard

### Login Flow:
1. User enters: Email
2. System sends OTP to email
3. User enters OTP
4. System verifies OTP
5. User logged in → Redirect to home/dashboard

---

## Changes Completed So Far:

✅ **Backend Models:**
- Created OTP model for storing verification codes
- Updated User model (removed password field)

✅ **Backend Utils:**
- OTP generation utility
- OTP verification utility

✅ **Backend Services:**
- Email service (console log for dev, ready for production email)

---

## Remaining Changes Needed:

### Backend:
1. ⏳ Create new auth controller with OTP logic
   - `sendOTP` - Generate and send OTP
   - `verifyOTP` - Verify OTP and create/login user
   - `resendOTP` - Resend OTP if expired

2. ⏳ Update auth routes
   - POST /api/auth/send-otp
   - POST /api/auth/verify-otp
   - POST /api/auth/resend-otp

3. ⏳ Update validators
   - Remove password validation
   - Add OTP validation

### Frontend:
1. ⏳ Update Registration page
   - Step 1: User info (name, email, phone, role)
   - Step 2: Enter OTP
   - Remove password fields

2. ⏳ Update Login page
   - Step 1: Enter email
   - Step 2: Enter OTP
   - Remove password field

3. ⏳ Create OTP Input Component
   - 6-digit OTP input boxes
   - Auto-focus next box
   - Resend OTP button
   - Countdown timer

4. ⏳ Update auth service
   - sendOTP function
   - verifyOTP function
   - resendOTP function

---

## Benefits of OTP Authentication:

✅ **Security:**
- No password storage
- Time-limited access codes
- Reduces password-related vulnerabilities

✅ **User Experience:**
- No need to remember passwords
- Quick login process
- Email-based verification

✅ **Legal Compliance:**
- Better audit trail
- Email verification built-in

---

## Development Notes:

### Email Service:
- **Development**: OTP logged to backend console
- **Production**: Need to configure:
  - Gmail SMTP
  - SendGrid
  - AWS SES
  - Or any email service

### Environment Variables Needed:
```env
# For production email
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

---

## Testing Strategy:

1. **Backend Testing:**
   - Test OTP generation
   - Test OTP expiry (10 minutes)
   - Test OTP verification
   - Test duplicate email handling

2. **Frontend Testing:**
   - Test registration flow
   - Test login flow
   - Test OTP input validation
   - Test resend OTP
   - Test expired OTP handling

---

## Migration Strategy:

Since we're changing authentication completely:

1. ⚠️ **Existing users**: Will need to register again (no passwords to migrate)
2. ⚠️ **Admin user**: Create new admin with OTP flow or seed directly
3. ✅ **Clean slate**: All new users use OTP from start

---

##  Decision Required:

**Do you want me to:**
1. ✅ **Continue with full OTP implementation** (Recommended)
2. ❌ Keep both password and OTP options
3. ❌ Implement OTP only for certain roles

**Please confirm to proceed with the remaining changes!**
