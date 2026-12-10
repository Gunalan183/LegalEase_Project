# 🔧 Fix MongoDB Atlas DNS Connection Issue

## 🎯 Problem: DNS Resolution Failure

You're getting this error:
```
querySrv ECONNREFUSED _mongodb._tcp.cluster0.xjitrxk.mongodb.net
```

This means your computer's DNS cannot resolve the MongoDB Atlas SRV record.

---

## ✅ Solution Options

### **Option 1: Use Standard Connection String (Recommended)**

Instead of `mongodb+srv://`, we'll use the direct `mongodb://` connection string.

#### Steps:

1. **Go to MongoDB Atlas Dashboard**
   - https://cloud.mongodb.com/

2. **Click "Connect" button on Cluster0**
   ```
   On your cluster overview, you'll see:
   [Connect] [Browse Collections] [Metrics]
   
   Click: [Connect]
   ```

3. **Choose "Drivers"**
   ```
   You'll see options:
   - Connect with MongoDB Compass
   - Connect your application  ← Choose this
   - Connect with MongoDB Shell
   ```

4. **Select Driver and Version**
   ```
   Driver: Node.js
   Version: 5.5 or later
   ```

5. **Look for Connection String**
   
   **Copy the string that looks like this:**
   ```
   mongodb+srv://gunalana18_db_user:<password>@cluster0.xjitrxk.mongodb.net/?retryWrites=true&w=majority&appName=LegalEase
   ```
   
   **BUT WE NEED THE ALTERNATIVE FORMAT**
   
   Look for a link that says:
   - "Using SRV connection format?"
   - "Connection string only" 
   - "Standard connection string"
   
   Click that to get the **standard format** starting with `mongodb://` (not `mongodb+srv://`)

6. **Alternative: Manually Construct Direct Connection**
   
   The direct connection string format is:
   ```
   mongodb://gunalana18_db_user:ML0ET7KXxwXaqwn1@cluster0-shard-00-00.xjitrxk.mongodb.net:27017,cluster0-shard-00-01.xjitrxk.mongodb.net:27017,cluster0-shard-00-02.xjitrxk.mongodb.net:27017/legalease?ssl=true&replicaSet=atlas-xxxxxx-shard-0&authSource=admin&retryWrites=true&w=majority
   ```
   
   **We need the exact host addresses from your cluster.**

---

### **Option 2: Change DNS Settings (Quick Fix)**

Your system DNS might be blocking MongoDB Atlas. Try using Google's DNS:

#### Windows:

1. **Open Network Settings**
   ```
   Press: Windows + R
   Type: ncpa.cpl
   Press: Enter
   ```

2. **Select Your Network Connection**
   ```
   Right-click your active connection (WiFi or Ethernet)
   Click: Properties
   ```

3. **Configure IPv4**
   ```
   Double-click: Internet Protocol Version 4 (TCP/IPv4)
   ```

4. **Set DNS Servers**
   ```
   Select: "Use the following DNS server addresses"
   
   Preferred DNS: 8.8.8.8
   Alternate DNS: 8.8.4.4
   
   Click: OK
   ```

5. **Restart PowerShell and Test**
   ```powershell
   cd backend
   node test-database.js
   ```

---

### **Option 3: Use MongoDB Compass First**

Test if MongoDB Compass can connect (it handles DNS differently):

1. **Download MongoDB Compass**
   - https://www.mongodb.com/try/download/compass

2. **Install and Open**

3. **Paste Connection String**
   ```
   mongodb+srv://gunalana18_db_user:ML0ET7KXxwXaqwn1@cluster0.xjitrxk.mongodb.net/
   ```

4. **Click Connect**

If Compass connects successfully:
- It means MongoDB Atlas is working fine
- The issue is with Node.js DNS resolution
- We need to use the standard connection string in your app

---

### **Option 4: Flush DNS Cache (Windows)**

Your DNS cache might be corrupted:

```powershell
# Run PowerShell as Administrator
ipconfig /flushdns
ipconfig /registerdns
```

Then test again.

---

### **Option 5: Check Firewall/Antivirus**

Some firewalls or antivirus software block DNS SRV lookups:

1. **Temporarily disable antivirus**
2. **Test connection**
3. **If it works**, add an exception for Node.js

---

## 🧪 Diagnostic Test

Run this to see the exact issue:

```powershell
cd backend
node test-simple-connection.js
```

This will tell us:
- ✅ If DNS resolution works
- ✅ What the actual server addresses are
- ✅ If we can connect directly

---

## 🎯 Recommended Quick Fix

Since network access is configured correctly in Atlas, let's try the **standard connection string**:

### Get Your Standard Connection String:

1. **Go to Atlas** → Cluster0 → **Connect**
2. **Choose "Connect your application"**
3. Look for: **"Connection String"** or **"Standard connection string"**
4. It should look like:
   ```
   mongodb://user:pass@host1:27017,host2:27017,host3:27017/database?options
   ```

5. **Copy that string** and tell me, or:
   - Say: "SHOW ME HOW TO GET STANDARD STRING"
   - Or paste what you see on the Connect screen

---

## 💡 Why This Happens

**SRV Connection (`mongodb+srv://`):**
- Uses DNS to automatically find server addresses
- Requires DNS SRV record lookups
- Your DNS might be blocking it

**Standard Connection (`mongodb://`):**
- Uses direct IP/hostname addresses
- No DNS SRV lookup needed
- More reliable in restrictive networks

---

## ⏭️ Next Steps

**Choose one:**

1. **"GET STANDARD STRING"** - I'll guide you to find it in Atlas
2. **"TRY DNS FIX"** - Try changing DNS to Google's servers
3. **"USE COMPASS"** - Install Compass and test with GUI first
4. **"CONTINUE ANYWAY"** - Proceed with Phase 2, fix DB later

Which option would you like to try? 🎯
