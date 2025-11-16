# Git Setup Guide - Step by Step

## 📍 WHERE TO RUN COMMANDS

**Location:** Your project root directory
**Path:** `C:\Users\Siranjeevi\silent roommate cursor`

This is the folder that contains:
- ✅ `backend/` folder
- ✅ `frontend/` folder
- ✅ `README.md`
- ✅ `.gitignore`
- ✅ `DEPLOYMENT.md`

---

## 🔧 STEP 1: Install Git (if not installed)

### Check if Git is installed:
1. Open PowerShell (as Administrator)
2. Run: `git --version`
3. If you see a version number → Git is installed ✅
4. If you see an error → Install Git (see below)

### Install Git:
1. Download from: https://git-scm.com/download/win
2. Run the installer
3. **Use default settings** (just click Next)
4. **Important:** Restart PowerShell after installation
5. Verify: Run `git --version` again

---

## 📂 STEP 2: Open PowerShell in Project Directory

### Option A: Using File Explorer
1. Open File Explorer
2. Navigate to: `C:\Users\Siranjeevi\silent roommate cursor`
3. Right-click in the folder
4. Select **"Open in Terminal"** or **"Open PowerShell window here"**

### Option B: Using PowerShell
1. Open PowerShell
2. Run this command:
```powershell
cd "C:\Users\Siranjeevi\silent roommate cursor"
```

### Verify you're in the right place:
Run this to see your folders:
```powershell
ls
```
You should see: `backend`, `frontend`, `README.md`, etc.

---

## 🚀 STEP 3: Run Git Commands

**IMPORTANT:** Run these commands **ONE BY ONE** in PowerShell, in the project root directory.

### 3.1 Initialize Git
```powershell
git init
```
**Expected output:** `Initialized empty Git repository in C:/Users/Siranjeevi/silent roommate cursor/.git/`

### 3.2 Check what will be committed
```powershell
git status
```
**Expected:** You should see a list of files. Make sure `.env` files are NOT listed (they should be ignored).

### 3.3 Add all files
```powershell
git add .
```
**Expected:** No output (this is normal)

### 3.4 Commit files
```powershell
git commit -m "Initial commit: Psy-Roommate app"
```
**Expected output:** 
```
[main (root-commit) xxxxxxx] Initial commit: Psy-Roommate app
 X files changed, X insertions(+)
```

---

## 🔗 STEP 4: Create GitHub Repository

**Do this BEFORE running the next commands!**

1. Go to: https://github.com/new
2. Repository name: `psy-roommate` (or any name)
3. Description: "AI-powered emotional wellness companion"
4. Choose **Public** or **Private**
5. ⚠️ **DO NOT** check "Initialize with README", ".gitignore", or "license"
6. Click **Create repository**

---

## 📤 STEP 5: Connect to GitHub

### 5.1 Get your repository URL
After creating the repository on GitHub, you'll see a page with commands. 
**Copy your repository URL** - it looks like:
```
https://github.com/YOUR_USERNAME/psy-roommate.git
```

### 5.2 Add remote (replace YOUR_USERNAME and repo name)
```powershell
git remote add origin https://github.com/YOUR_USERNAME/psy-roommate.git
```
**Example:** If your username is `john` and repo is `psy-roommate`:
```powershell
git remote add origin https://github.com/john/psy-roommate.git
```

### 5.3 Rename branch to main
```powershell
git branch -M main
```

### 5.4 Push to GitHub
```powershell
git push -u origin main
```

**Expected:** You'll be asked for your GitHub username and password/token.

---

## 🔐 STEP 6: GitHub Authentication

### Option A: GitHub Username + Personal Access Token (Recommended)
1. Go to: https://github.com/settings/tokens
2. Click **Generate new token (classic)**
3. Name it: `psy-roommate-deploy`
4. Check: `repo` (full control)
5. Click **Generate token**
6. **COPY THE TOKEN** (you won't see it again!)
7. When prompted:
   - Username: Your GitHub username
   - Password: Paste the token (not your password!)

### Option B: GitHub CLI (Alternative)
```powershell
# Install GitHub CLI first
winget install --id GitHub.cli

# Then authenticate
gh auth login
```

---

## ✅ VERIFY PUSH SUCCESSFUL

1. Go to: https://github.com/YOUR_USERNAME/psy-roommate
2. You should see all your files!
3. **Check:** `.env` files should NOT be visible (protected by `.gitignore`)

---

## 🎯 QUICK REFERENCE

**Location:** `C:\Users\Siranjeevi\silent roommate cursor`

**Commands (run in order):**
```powershell
cd "C:\Users\Siranjeevi\silent roommate cursor"
git init
git add .
git commit -m "Initial commit: Psy-Roommate app"
git remote add origin https://github.com/YOUR_USERNAME/psy-roommate.git
git branch -M main
git push -u origin main
```

---

## ❓ TROUBLESHOOTING

### "git is not recognized"
→ Install Git first (Step 1)

### "fatal: not a git repository"
→ Run `git init` first

### "error: remote origin already exists"
→ Run: `git remote remove origin` then add again

### "failed to push"
→ Check your GitHub username and token
→ Make sure repository exists on GitHub first

---

## 📝 NEXT STEPS

After pushing to GitHub:
1. ✅ Go to **Step 3** in `DEPLOYMENT.md` - Deploy Backend to Render
2. ✅ Go to **Step 4** in `DEPLOYMENT.md` - Deploy Frontend to Vercel

---

**You're now ready to deploy! 🚀**

