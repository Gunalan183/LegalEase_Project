# Testing Lawyer Management APIs

## Prerequisites
- Backend running on http://localhost:5000
- Frontend running on http://localhost:5173
- MongoDB connected
- At least one registered lawyer account

## Test Steps

### 1. Register a Lawyer Account (If not already registered)

**URL:** http://localhost:5173/register

**Steps:**
1. Select "Lawyer" role
2. Enter name: `Test Lawyer`
3. Enter email: `lawyer@test.com`
4. Enter phone: `9876543210`
5. Click "Send OTP"
6. Check email for OTP
7. Enter OTP
8. Should register and redirect to `/lawyer/dashboard`

### 2. Test Lawyer Dashboard

**URL:** http://localhost:5173/lawyer/dashboard

**Expected to see:**
- ✅ Profile header with name and email
- ✅ Verification status badge (yellow "Pending" initially)
- ✅ Warning: "Profile Incomplete"
- ✅ Stats cards:
  - Total Cases: 0
  - Rating: 0.0
  - Documents: 0
  - Experience: 0y
- ✅ Basic Information section (mostly empty)
- ✅ No specializations message
- ✅ Edit Profile button

### 3. Test API Endpoints Directly

#### Get Lawyer Profile
```bash
# Windows PowerShell
$token = "YOUR_JWT_TOKEN_HERE"
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Get profile
Invoke-RestMethod -Uri "http://localhost:5000/api/lawyers/profile/me" -Headers $headers -Method Get
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "lawyer": {
      "_id": "...",
      "userId": {
        "fullName": "Test Lawyer",
        "email": "lawyer@test.com",
        "phone": "9876543210"
      },
      "barCouncilNumber": "",
      "specialization": [],
      "experience": 0,
      "profileCompleted": false,
      "verificationStatus": "pending",
      "verificationDocuments": [],
      "rating": {
        "average": 0,
        "count": 0
      }
    }
  }
}
```

#### Get Lawyer Statistics
```bash
Invoke-RestMethod -Uri "http://localhost:5000/api/lawyers/stats/me" -Headers $headers -Method Get
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "stats": {
      "totalCases": 0,
      "rating": {
        "average": 0,
        "count": 0
      },
      "verificationStatus": "pending",
      "profileCompleted": false,
      "documentsUploaded": 0
    }
  }
}
```

#### Update Lawyer Profile
```bash
$profileData = @{
    barCouncilNumber = "BAR123456"
    specialization = @("Criminal Law", "Family Law")
    experience = 5
    consultationFee = 1500
    consultationModes = @("In-Person", "Video Call")
    about = "Experienced lawyer specializing in criminal and family law"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/lawyers/profile" -Headers $headers -Method Put -Body $profileData
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "lawyer": {
      "barCouncilNumber": "BAR123456",
      "specialization": ["Criminal Law", "Family Law"],
      "experience": 5,
      "consultationFee": 1500,
      ...
    }
  }
}
```

#### Get All Lawyers (Public - should return empty until verified)
```bash
Invoke-RestMethod -Uri "http://localhost:5000/api/lawyers" -Method Get
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Lawyers retrieved successfully",
  "data": {
    "lawyers": [],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 0,
      "pages": 0
    }
  }
}
```
(Empty because only verified lawyers appear publicly)

### 4. Browser Console Testing

**Open Browser Console** (F12) on http://localhost:5173/lawyer/dashboard

```javascript
// Import the service (assuming it's in context)
// Or make direct API calls

// Get profile
fetch('http://localhost:5000/api/lawyers/profile/me', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  }
})
.then(r => r.json())
.then(data => console.log('Profile:', data));

// Get stats
fetch('http://localhost:5000/api/lawyers/stats/me', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  }
})
.then(r => r.json())
.then(data => console.log('Stats:', data));
```

### 5. Check Backend Logs

Backend terminal should show:
```
◇ injected env (11) from .env
🚀 Server is running on port 5000
📍 Environment: development
📡 Mongoose connected to MongoDB
✅ MongoDB Connected: ...
📊 Database Name: legalease
```

No errors should appear when visiting the dashboard.

### 6. Check Network Tab

**In browser DevTools > Network tab:**
1. Visit `/lawyer/dashboard`
2. Should see:
   - GET `/api/lawyers/profile/me` - Status 200
   - GET `/api/lawyers/stats/me` - Status 200
3. No 404 or 500 errors

## Common Issues

### Issue: "Lawyer profile not found"
**Solution:** The lawyer profile is created automatically during registration. If missing:
1. Check if user has role "lawyer"
2. Check database for Lawyer document with matching userId

### Issue: 404 on API calls
**Solution:**
1. Check backend is running
2. Verify routes are mounted in server.js
3. Check URL is correct: `/api/lawyers/...`

### Issue: 401 Unauthorized
**Solution:**
1. Check JWT token exists in localStorage
2. Token might be expired - try logging in again
3. Check Authorization header is included

### Issue: CORS errors
**Solution:**
1. Check backend CORS config allows http://localhost:5173
2. Credentials should be included in requests

## Success Criteria

- [x] Backend starts without errors
- [ ] Can register as lawyer
- [ ] Can access `/lawyer/dashboard`
- [ ] Dashboard loads profile data
- [ ] Stats display correctly
- [ ] No console errors
- [ ] API calls return 200 status
- [ ] Verification badge shows "Pending"
- [ ] "Profile Incomplete" warning shows

## Next Test: Profile Editing

After these tests pass, we'll need to create the EditProfile page to:
- Update profile information
- Upload documents
- Mark profile complete
- Submit for verification 