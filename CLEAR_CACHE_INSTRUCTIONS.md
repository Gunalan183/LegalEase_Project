# Clear Frontend Cache Instructions

The 404 errors you're seeing are because the frontend has cached old lawyer IDs that don't exist in the database.

## Solution 1: Clear Browser Storage (Recommended)

1. Open your browser's Developer Tools (F12)
2. Go to the **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Find **Local Storage** in the left sidebar
4. Click on your app's URL (e.g., `http://localhost:5173`)
5. Click the "Clear All" button or delete all entries
6. Refresh the page (Ctrl+R or F5)

## Solution 2: Clear Specific localStorage Keys

Open the browser console and run:
```javascript
// Clear all LegalEase localStorage
localStorage.removeItem('le_appointments');
localStorage.removeItem('le_cases');
localStorage.removeItem('le_documents');
localStorage.removeItem('le_articles');
localStorage.removeItem('le_notifications');
localStorage.removeItem('le_lawyer_profiles');

// Or clear everything
localStorage.clear();

// Then refresh the page
location.reload();
```

## Solution 3: Hard Refresh

- **Windows/Linux**: Ctrl + Shift + R or Ctrl + F5
- **Mac**: Cmd + Shift + R

## What Changed?

We've now populated the database with real lawyer data:

### New Lawyers in Database:
1. **Adv. Priya Sharma** (priya.sharma@legalease.dev)
   - Specialization: Family Law, Property Law
   - Status: Verified
   - ID: 6b1ace4d7a95223393be6198

2. **Adv. Rohan Mehta** (rohan.mehta@legalease.dev)
   - Specialization: Criminal Law, Cybercrime
   - Status: Verified
   - ID: 6b1ace4e7a95223393be619d

3. **Adv. Ananya Iyer** (ananya.iyer@legalease.dev)
   - Specialization: Business Law, Tax Law
   - Status: Verified
   - ID: 6b1ace4e7a95223393be61a2

4. **Adv. Vikram Singh** (vikram.singh@legalease.dev)
   - Specialization: Employment Law, Constitutional Law
   - Status: Pending
   - ID: 6b1ace4e7a95223393be61a7

5. **Adv. Meera Nair** (meera.nair@legalease.dev)
   - Specialization: Consumer Protection, Property Law
   - Status: Verified
   - ID: 6b1ace4e7a95223393be61ac

### Login Credentials
All lawyers can be logged in with:
- **Password**: password123

## Backend Fixes Applied

1. ✅ Seeded 5 lawyers into the database
2. ✅ Fixed route ordering in `lawyerRoutes.js` to prevent ID conflicts
3. ✅ All lawyers have proper MongoDB ObjectIDs

## Testing

After clearing cache, try:
1. Visit the lawyers list page
2. Click on any lawyer card
3. The lawyer detail page should load without 404 errors

## If Issues Persist

1. Make sure the backend server is running (`npm start` in `/backend`)
2. Make sure the frontend dev server is running (`npm run dev` in `/frontend`)
3. Check browser console for any additional errors
4. Verify the API base URL in frontend `.env` matches your backend port
