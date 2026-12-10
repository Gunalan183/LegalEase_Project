# 🔗 Get Standard MongoDB Connection String

## 🎯 Goal: Get the Direct Connection String (without SRV)

Your DNS cannot resolve `mongodb+srv://` addresses. We need the standard `mongodb://` format.

---

## 📋 Step-by-Step Guide

### Step 1: Go to Your Cluster
```
1. Open: https://cloud.mongodb.com/
2. Find your "Cluster0" card
3. Click the [Connect] button
```

### Step 2: Choose Connection Method
```
You'll see a modal with options:

1. Access your data through tools
   - Compass
   - VS Code
   - Shell

2. Connect your application  ← CLICK THIS
   
3. Use connection string in your application code
```

### Step 3: View Connection String
```
You should see:

Driver: [Node.js ▼]  Version: [5.5 or later ▼]

Connection String:
┌────────────────────────────────────────────┐
│ mongodb+srv://gunalana18_db_user:          │
│ <password>@cluster0.xjitrxk.mongodb...    │
└────────────────────────────────────────────┘

[Copy] button
```

### Step 4: Look for Standard Format Option

Look for one of these links near the connection string:
- **"Connection string only"**
- **"Standard connection string format"**
- **"Use the standard connection string format"**
- A toggle or link to switch formats

**Click it!**

### Step 5: Get the Standard String

It should show something like:
```
mongodb://gunalana18_db_user:<password>@cluster0-shard-00-00.xjitrxk.mongodb.net:27017,cluster0-shard-00-01.xjitrxk.mongodb.net:27017,cluster0-shard-00-02.xjitrxk.mongodb.net:27017/?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin&retryWrites=true&w=majority
```

**Copy this entire string!**

---

## 🖼️ Visual Guide

### What the Connect Modal Looks Like:

```
┌───────────────────────────────────────────────┐
│  Connect to Cluster0                     [X]  │
├───────────────────────────────────────────────┤
│                                               │
│  Choose a connection method:                  │
│                                               │
│  🔧 Compass                                   │
│  💻 Connect your application  ← CLICK        │
│  ⌨️  Shell                                    │
│                                               │
└───────────────────────────────────────────────┘

After clicking "Connect your application":

┌───────────────────────────────────────────────┐
│  Connect your application                [X]  │
├───────────────────────────────────────────────┤
│                                               │
│  Select your driver and version               │
│  Driver: Node.js ▼  Version: 5.5 or later ▼ │
│                                               │
│  📋 Connection String                         │
│  ┌─────────────────────────────────────────┐│
│  │ mongodb+srv://...                        ││
│  └─────────────────────────────────────────┘│
│  [Copy]                                       │
│                                               │
│  🔗 Use standard connection string format     │
│     ↑ CLICK THIS LINK                         │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 📸 Alternative Method (If No Link Found)

If you don't see a link to get standard format:

### Copy What You See and Tell Me

**Say: "HERE'S WHAT I SEE:"** and paste the connection details shown

Or take these details from the connection screen:
- Primary node address
- Secondary node addresses (if shown)
- Replica set name

---

## 🚀 Once You Have the Standard String

### Tell Me or Paste It Here

Format will be:
```
mongodb://username:password@host1:27017,host2:27017,host3:27017/database?options
```

**I'll update your `.env` file with this connection string!**

---

## ⚡ Quick Alternative

If you can't find the standard string, **just tell me** and I'll help construct it manually using your cluster information.

Say:
- **"CAN'T FIND STANDARD STRING"**
- **"SHOW ME SCREENSHOT"** (I'll describe exactly what to look for)
- **"HERE'S MY CONNECTION STRING: [paste]"**

---

## 🎯 What We're Looking For

**Current (Not Working):**
```
mongodb+srv://gunalana18_db_user:ML0ET7KXxwXaqwn1@cluster0.xjitrxk.mongodb.net/legalease
```

**Need (Will Work):**
```
mongodb://gunalana18_db_user:ML0ET7KXxwXaqwn1@cluster0-shard-00-00.xjitrxk.mongodb.net:27017,cluster0-shard-00-01.xjitrxk.mongodb.net:27017,cluster0-shard-00-02.xjitrxk.mongodb.net:27017/legalease?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin
```

Notice the difference:
- ❌ `mongodb+srv://` → Uses DNS (not working for you)
- ✅ `mongodb://` → Direct addresses (will work!)

---

**Go to Atlas now and follow the steps above. Then paste the connection string here or tell me what you see!** 🎯
