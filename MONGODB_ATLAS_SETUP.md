# MongoDB Atlas - Network Access Setup Guide

## 🎯 Goal: Allow Access from All IP Addresses

This guide will help you configure MongoDB Atlas to accept connections from any IP address (required for development).

---

## 📝 Step-by-Step Instructions

### Step 1: Log in to MongoDB Atlas

1. Open your browser
2. Go to: **https://cloud.mongodb.com/**
3. Log in with your credentials
4. You should see your MongoDB Atlas dashboard

---

### Step 2: Navigate to Network Access

**Option A - Using Left Sidebar:**
```
1. Look at the left sidebar
2. Under "Security" section
3. Click on "Network Access"
```

**Option B - If you don't see sidebar:**
```
1. Click on your project name at the top
2. Go to "Network Access" tab
```

---

### Step 3: Add IP Address

Once you're on the **Network Access** page:

#### 3.1 Click "Add IP Address" Button
```
Look for a button that says:
[+ ADD IP ADDRESS]

Click it!
```

#### 3.2 Choose "Allow Access from Anywhere"
```
A modal/popup will appear with options:

○ Add Current IP Address
○ Add a Different IP Address  
● Allow Access from Anywhere  ← SELECT THIS ONE

Click on "Allow Access from Anywhere"
```

#### 3.3 Confirm the Entry
```
You should see:

Access List Entry: 0.0.0.0/0
Comment: Allow access from anywhere (optional)

Click: [Confirm]
```

---

### Step 4: Wait for Changes to Apply

```
⏳ Status: Pending...

After clicking Confirm:
- You'll see "Status: Pending" for 1-2 minutes
- Wait until it changes to "Status: Active"
- This usually takes 30 seconds to 2 minutes
```

**What it looks like:**
```
IP Address          Comment                    Status
0.0.0.0/0          (optional comment)         ● Active
```

---

### Step 5: Verify the Configuration

You should now see in your Network Access list:

```
✅ IP Address: 0.0.0.0/0
✅ Status: Active (green dot)
✅ Comment: Allow access from anywhere
```

---

## 🖼️ Visual Reference

### What You're Looking For:

```
┌─────────────────────────────────────────────────────┐
│  MongoDB Atlas Dashboard                            │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Security                                           │
│  ├── 📊 Database Access                            │
│  └── 🌐 Network Access  ← CLICK HERE               │
│                                                     │
└─────────────────────────────────────────────────────┘

After clicking Network Access:

┌─────────────────────────────────────────────────────┐
│  Network Access                 [+ ADD IP ADDRESS]  │ ← CLICK THIS
├─────────────────────────────────────────────────────┤
│  IP Access List                                     │
│  ┌────────────────────────────────────────────┐   │
│  │  IP Address: 0.0.0.0/0                     │   │
│  │  Comment: Allow from anywhere              │   │
│  │  Status: ● Active                          │   │
│  └────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## 🔍 Detailed Click-by-Click Instructions

### Starting from Dashboard:

**Step 1:**
```
You see: [Your Organization] > [Your Project] > Dashboard
        
Action: Look at the LEFT SIDEBAR
```

**Step 2:**
```
In Left Sidebar, find:
└── SECURITY
    ├── Quickstart
    ├── Database Access
    └── Network Access  ← CLICK THIS
```

**Step 3:**
```
You'll see a page titled: "Network Access"

Look for button: [+ ADD IP ADDRESS]
                 
Click it!
```

**Step 4:**
```
A popup appears with radio button options:

( ) Add Current IP Address
    Shows your current IP like: 192.168.1.100

( ) Add a Different IP Address
    Empty text field

(•) Allow Access from Anywhere  ← SELECT THIS
    Shows: 0.0.0.0/0

[Cancel]  [Confirm]  ← Click Confirm
```

**Step 5:**
```
Wait 1-2 minutes...

Status changes from: ⏳ Pending → ✅ Active
```

---

## ✅ How to Verify It Worked

After completing the steps:

### 1. Visual Check in Atlas
```
On the Network Access page, you should see:

IP Address          Status        Actions
0.0.0.0/0          ● Active      [Edit] [Delete]
```

### 2. Test Connection from Your Computer

**Open PowerShell/Terminal and run:**

```bash
cd backend
node test-database.js
```

**Expected Success Output:**
```
🧪 Testing MongoDB Connection...

1. Checking MongoDB URI...
   ✅ URI loaded

2. Connecting to MongoDB...
   ✅ Successfully connected to MongoDB!

3. Connection Details:
   Host: cluster0-shard-00-00.xjitrxk.mongodb.net
   Database: legalease
   
✅ All database tests passed!
🚀 MongoDB Atlas is ready for use.
```

---

## 🚨 Common Issues & Solutions

### Issue 1: Can't Find "Network Access"

**Solution:**
```
1. Make sure you're logged in to cloud.mongodb.com
2. Click on your PROJECT name at the top
3. The left sidebar should appear
4. Network Access is under the SECURITY section
```

### Issue 2: "Add IP Address" Button is Disabled

**Solution:**
```
You might not have permission.

1. Check your user role (should be Project Owner or Editor)
2. Contact the project admin to grant you access
3. Or ask them to add 0.0.0.0/0 for you
```

### Issue 3: Status Stays "Pending" for Too Long

**Solution:**
```
1. Wait up to 5 minutes
2. Refresh the page
3. If still pending after 5 minutes:
   - Delete the entry
   - Add it again
   - Contact MongoDB support if issue persists
```

### Issue 4: Can't See the Popup/Modal

**Solution:**
```
1. Check if popup blocker is active
2. Try a different browser
3. Disable browser extensions temporarily
4. Try incognito/private mode
```

---

## 🔐 Security Note

### Understanding 0.0.0.0/0

```
0.0.0.0/0 means: "Allow from ANY IP address"

✅ Good for: Development, Testing, Learning
⚠️  For Production: Use specific IP addresses
```

### For Production (Later):

Instead of 0.0.0.0/0, you should:
```
1. Add your server's specific IP address
2. Add your team members' IPs individually
3. Use VPN IP if your company has one
4. Enable additional security features
```

**For now (Development): 0.0.0.0/0 is PERFECT!** ✅

---

## 🎓 What Does This Do?

### Before Setting Network Access:
```
Your Computer  ❌ → MongoDB Atlas
(Connection Refused - IP not allowed)
```

### After Setting 0.0.0.0/0:
```
Your Computer  ✅ → MongoDB Atlas
Any IP         ✅ → MongoDB Atlas
(All connections allowed)
```

---

## 📱 Mobile/Tablet Access

If you're using MongoDB Atlas app:

```
1. Open MongoDB Atlas mobile app
2. Tap on your project
3. Tap "Network Access"
4. Tap "+" (Add IP)
5. Select "Allow Access from Anywhere"
6. Tap "Confirm"
```

---

## ✍️ Alternative Method (Manual Entry)

If "Allow Access from Anywhere" option is not visible:

**Manually type:**
```
IP Address: 0.0.0.0/0
Description: Allow all IPs for development
```

Then click **[Add Entry]** or **[Confirm]**

---

## 🧪 Test After Setup

Once you see **"Status: Active"**, immediately test:

```powershell
# Windows PowerShell
cd g:\Final-year Projects\LegalEase\backend
node test-database.js
```

```bash
# Mac/Linux Terminal  
cd ~/Final-year\ Projects/LegalEase/backend
node test-database.js
```

---

## 📸 Screenshots Reference

**Where to find Network Access:**
```
MongoDB Atlas Dashboard
│
├─ Home
├─ Clusters
├─ Data Services
└─ Security
    ├─ Database Access
    └─ Network Access  ← HERE!
```

**What the IP entry looks like:**
```
┌────────────────────────────────────────────┐
│ IP Access List                             │
├────────────────────────────────────────────┤
│ IP Address │ Comment      │ Status         │
├────────────┼──────────────┼────────────────┤
│ 0.0.0.0/0  │ Allow all    │ ● Active      │
└────────────────────────────────────────────┘
```

---

## 🎯 Success Checklist

After following this guide, verify:

- [ ] Logged in to cloud.mongodb.com
- [ ] Found "Network Access" under Security
- [ ] Clicked "Add IP Address"
- [ ] Selected "Allow Access from Anywhere"
- [ ] Saw 0.0.0.0/0 in the entry
- [ ] Clicked "Confirm"
- [ ] Waited for "Status: Active"
- [ ] Tested with `node test-database.js`
- [ ] Saw ✅ Connection successful

---

## 🆘 Still Having Issues?

If you're stuck at any step:

1. **Take a screenshot** of what you're seeing
2. **Note the exact error message** if any
3. **Tell me which step** you're stuck on

Say: **"STUCK ON STEP X"** and describe what you see

---

## ⏭️ Next Steps After Success

Once you see ✅ Connection successful:

1. ✅ Your MongoDB Atlas is fully configured
2. ✅ Your backend can connect to the database
3. ✅ Ready to proceed to Phase 2
4. 🚀 Say "CONTINUE" or "NEXT PHASE" to start development

---

**This configuration only needs to be done ONCE.**

After this, your LegalEase app will always be able to connect to MongoDB Atlas! 🎉

---

**Updated:** December 10, 2026  
**For:** LegalEase Development Setup
