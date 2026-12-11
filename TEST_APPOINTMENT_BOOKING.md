# Test Appointment Booking - Step by Step

This guide will help you test the appointment booking functionality end-to-end.

## Prerequisites
✅ Backend server running on `http://localhost:5000`
✅ Database seeded with lawyers (run `node seedLawyers.js`)
✅ Test client exists in database

## Test Steps

### Step 1: Login as Client

**PowerShell:**
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"email":"testclient@legalease.dev","password":"password123"}'

$token = $response.data.token
Write-Host "Token: $token"
```

**Expected Result:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1...",
    "user": { ... }
  }
}
```

### Step 2: Get List of Lawyers

**PowerShell:**
```powershell
$lawyers = Invoke-RestMethod -Uri "http://localhost:5000/api/lawyers" `
  -Method GET

Write-Host "Found $($lawyers.data.lawyers.Count) lawyers"
$lawyers.data.lawyers | Format-Table -Property @{Label="Name";Expression={$_.userId.fullName}}, @{Label="ID";Expression={$_.userId._id}}, specialization, consultationFee
```

**Expected Result:**
```
Found 4 lawyers
Name                   ID                        specialization                    consultationFee
----                   --                        --------------                    ---------------
Adv. Priya Sharma      6b1ada7fd00b6087b60a44c7  {Family Law, Property Law}        1500
Adv. Rohan Mehta       6b1ada7fd00b6087b60a44cc  {Criminal Law, Cybercrime}        2000
...
```

### Step 3: Check Available Time Slots

**PowerShell:**
```powershell
# Replace {lawyerId} with actual ID from step 2
$lawyerId = "6b1ada7fd00b6087b60a44c7"
$date = "2026-12-15"

$availability = Invoke-RestMethod -Uri "http://localhost:5000/api/appointments/availability/$lawyerId/$date" `
  -Method GET

Write-Host "Available slots for $date :"
$availability.data.availableSlots | ForEach-Object { Write-Host "  - $($_.start) to $($_.end)" }
```

**Expected Result:**
```
Available slots for 2026-12-15:
  - 09:00 to 12:00
  - 14:00 to 17:00
```

### Step 4: Book an Appointment

**PowerShell:**
```powershell
$appointmentData = @{
  lawyerId = "6b1ada7fd00b6087b60a44c7"
  appointmentDate = "2026-12-15"
  timeSlot = @{
    start = "09:00"
    end = "12:00"
  }
  consultationType = "Video Call"
  reason = "Need legal consultation for property dispute"
  notes = "Urgent matter"
} | ConvertTo-Json

$headers = @{
  "Authorization" = "Bearer $token"
  "Content-Type" = "application/json"
}

$booking = Invoke-RestMethod -Uri "http://localhost:5000/api/appointments" `
  -Method POST `
  -Headers $headers `
  -Body $appointmentData

Write-Host "✅ Appointment booked!"
Write-Host "   ID: $($booking.data.appointment._id)"
Write-Host "   Status: $($booking.data.appointment.status)"
Write-Host "   Lawyer: $($booking.data.appointment.lawyerId.fullName)"
```

**Expected Result:**
```json
{
  "success": true,
  "message": "Appointment created successfully",
  "data": {
    "appointment": {
      "_id": "6b1ada87a9161c1ffaa4e58c",
      "clientId": { ... },
      "lawyerId": { ... },
      "appointmentDate": "2026-12-15T00:00:00.000Z",
      "timeSlot": {
        "start": "09:00",
        "end": "12:00"
      },
      "consultationType": "Video Call",
      "status": "pending",
      "reason": "Need legal consultation for property dispute",
      "fee": 1500,
      ...
    }
  }
}
```

### Step 5: View Your Appointments

**PowerShell:**
```powershell
$appointments = Invoke-RestMethod -Uri "http://localhost:5000/api/appointments" `
  -Method GET `
  -Headers @{"Authorization" = "Bearer $token"}

Write-Host "Your appointments:"
$appointments.data.appointments | Format-Table -Property @{Label="Lawyer";Expression={$_.lawyerId.fullName}}, appointmentDate, status, consultationType
```

**Expected Result:**
```
Your appointments:
Lawyer              appointmentDate           status   consultationType
------              ---------------           ------   ----------------
Adv. Priya Sharma   2026-12-15T00:00:00.000Z  pending  Video Call
```

### Step 6: Test as Lawyer (Confirm Appointment)

**PowerShell:**
```powershell
# Login as lawyer
$lawyerAuth = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"email":"priya.sharma@legalease.dev","password":"password123"}'

$lawyerToken = $lawyerAuth.data.token

# Get lawyer's appointments
$lawyerAppointments = Invoke-RestMethod -Uri "http://localhost:5000/api/appointments" `
  -Method GET `
  -Headers @{"Authorization" = "Bearer $lawyerToken"}

Write-Host "Pending appointments: $($lawyerAppointments.data.appointments.Count)"

# Confirm the first pending appointment
$appointmentId = $lawyerAppointments.data.appointments[0]._id

$confirmed = Invoke-RestMethod -Uri "http://localhost:5000/api/appointments/$appointmentId/confirm" `
  -Method PUT `
  -Headers @{"Authorization" = "Bearer $lawyerToken"}

Write-Host "✅ Appointment confirmed!"
Write-Host "   Status: $($confirmed.data.appointment.status)"
```

## Quick Test with Browser Console

If you prefer testing from the frontend, open your browser console on `http://localhost:5173` and run:

```javascript
// 1. Login as client
const loginRes = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'testclient@legalease.dev',
    password: 'password123'
  })
});
const { data: { token } } = await loginRes.json();
console.log('Logged in, token:', token);

// 2. Get lawyers
const lawyersRes = await fetch('http://localhost:5000/api/lawyers');
const { data: { lawyers } } = await lawyersRes.json();
console.log('Lawyers:', lawyers);

// 3. Check availability
const lawyerId = lawyers[0].userId._id;
const availRes = await fetch(`http://localhost:5000/api/appointments/availability/${lawyerId}/2026-12-15`);
const { data: { availableSlots } } = await availRes.json();
console.log('Available slots:', availableSlots);

// 4. Book appointment
const bookRes = await fetch('http://localhost:5000/api/appointments', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    lawyerId: lawyerId,
    appointmentDate: '2026-12-15',
    timeSlot: availableSlots[0],
    consultationType: 'Video Call',
    reason: 'Legal consultation needed',
    notes: 'Test booking'
  })
});
const { data: { appointment } } = await bookRes.json();
console.log('✅ Booked:', appointment);
```

## Common Issues

### ❌ "Lawyer not found or not verified"
**Solution:** Make sure you're using the User ID, not the Lawyer profile ID. Use `lawyer.userId._id`.

### ❌ "No available slots for this date"
**Solution:** 
- Check if lawyer works on that day (availability.days)
- Try a different date
- Verify lawyer has timeSlots configured

### ❌ "This time slot is already booked"
**Solution:** Choose a different time slot or date.

### ❌ 401 Unauthorized
**Solution:** Token expired or invalid. Login again to get a fresh token.

### ❌ CORS Error
**Solution:** Make sure FRONTEND_URL in backend .env matches your frontend URL.

## Success Criteria

✅ Client can login
✅ Client can view verified lawyers
✅ Client can see lawyer's available time slots
✅ Client can book an appointment
✅ Appointment appears in client's appointments list
✅ Lawyer can see pending appointments
✅ Lawyer can confirm/reject appointments

## Next: Test on Frontend

After backend tests pass:

1. Clear browser localStorage
2. Login as client on frontend
3. Navigate to Lawyers page
4. Click on a lawyer
5. Click "Book Appointment"
6. Complete the booking form
7. Verify appointment appears in "My Appointments"
