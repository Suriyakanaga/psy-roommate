# Psy-Roommate - Complete Deployment Guide

This guide will walk you through deploying Psy-Roommate step-by-step.

## Prerequisites

- ✅ GitHub account (free)
- ✅ Render account (free) - for backend
- ✅ Vercel account (free) - for frontend
- ✅ OpenAI API key (already configured)

---

## Step 1: Prepare Your Code for Deployment

### 1.1 Create `.gitignore` file (✅ Already created)
This protects your API key from being pushed to GitHub.

### 1.2 Verify your setup:
```bash
# Backend should have:
backend/.env          # Contains your OPENAI_API_KEY (NOT in git)
backend/server.js     # Main server file
backend/package.json  # Dependencies

# Frontend should have:
frontend/package.json
frontend/vite.config.js
frontend/src/         # All React components
```

---

## Step 2: Push Code to GitHub

### 2.1 Initialize Git (if not already done)
```bash
cd "C:\Users\Siranjeevi\silent roommate cursor"
git init
```

### 2.2 Create a GitHub Repository
1. Go to https://github.com/new
2. Repository name: `psy-roommate` (or any name you like)
3. Description: "AI-powered emotional wellness companion"
4. Choose **Public** (or Private if you prefer)
5. **DO NOT** initialize with README, .gitignore, or license
6. Click **Create repository**

### 2.3 Push Your Code
```bash
# Add all files
git add .

# Commit
git commit -m "Initial commit: Psy-Roommate app"

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/psy-roommate.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Important:** Make sure `.env` files are NOT in git (they should be ignored by `.gitignore`)

---

## Step 3: Deploy Backend to Render

### 3.1 Create Render Account
1. Go to https://render.com
2. Click **Sign Up** (free)
3. Sign up with GitHub (recommended)

### 3.2 Create New Web Service
1. Click **New +** → **Web Service**
2. Click **Connect GitHub account** (if not already connected)
3. Select your repository: `psy-roommate`
4. Click **Connect**

### 3.3 Configure Backend Service
Fill in the following:

**Basic Settings:**
- **Name:** `psy-roommate-backend` (or any name)
- **Region:** Choose closest to you (e.g., Singapore, US East)
- **Branch:** `main`
- **Root Directory:** `backend` ⚠️ **IMPORTANT: Set this!**
- **Runtime:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

**Environment Variables:**
Click **Add Environment Variable**:
- **Key:** `OPENAI_API_KEY`
- **Value:** `[YOUR_OPENAI_API_KEY]`
**Plan:**
- Choose **Free** (750 hours/month free)

### 3.4 Deploy Backend
1. Click **Create Web Service**
2. Wait for deployment (5-10 minutes)
3. Once deployed, you'll see: `✅ Your service is live at https://your-app.onrender.com`
4. **Copy this URL** - you'll need it for frontend!

### 3.5 Test Backend
1. Visit: `https://your-app.onrender.com/health`
2. Should see: `{"status":"ok","service":"psy-roommate-backend","apiKeyConfigured":true}`

---

## Step 4: Deploy Frontend to Vercel

### 4.1 Create Vercel Account
1. Go to https://vercel.com
2. Click **Sign Up** (free)
3. Sign up with GitHub (recommended)

### 4.2 Import Project
1. Click **Add New...** → **Project**
2. Select your repository: `psy-roommate`
3. Click **Import**

### 4.3 Configure Frontend
Fill in the following:

**Project Settings:**
- **Framework Preset:** Vite
- **Root Directory:** `frontend` ⚠️ **IMPORTANT: Click Edit and set this!**
- **Build Command:** `npm run build` (auto-detected)
- **Output Directory:** `dist` (auto-detected)
- **Install Command:** `npm install` (auto-detected)

**Environment Variables:**
Click **Add Environment Variable**:
- **Key:** `VITE_API_URL`
- **Value:** `https://your-app.onrender.com` (use your Render backend URL from Step 3.4)

### 4.4 Deploy Frontend
1. Click **Deploy**
2. Wait for deployment (2-5 minutes)
3. Once deployed, you'll see: `✅ Your site is live at https://your-app.vercel.app`
4. **This is your app URL!**

---

## Step 5: Verify Deployment

### 5.1 Test Backend
- Visit: `https://your-backend.onrender.com/health`
- Should see: `{"status":"ok",...}`

### 5.2 Test Frontend
- Visit: `https://your-frontend.vercel.app`
- Should see the Psy-Roommate interface
- Try sending a message to test API connection

---

## Step 6: Update Frontend (if Backend URL changes)

If you need to update the frontend's backend URL:
1. Go to Vercel Dashboard
2. Select your project
3. Go to **Settings** → **Environment Variables**
4. Update `VITE_API_URL` value
5. Click **Save**
6. Go to **Deployments** tab
7. Click **...** on latest deployment → **Redeploy**

---

## Troubleshooting

### Backend not working?
1. Check Render logs: Go to your Render service → **Logs** tab
2. Verify environment variables are set correctly
3. Check API key is valid
4. Make sure Root Directory is set to `backend`

### Frontend can't connect to backend?
1. Verify `VITE_API_URL` in Vercel environment variables
2. Check CORS is enabled in backend (it is ✅)
3. Make sure backend URL doesn't have trailing slash
4. Redeploy frontend after changing environment variable

### API key errors?
1. Double-check API key in Render environment variables
2. Make sure there are no extra spaces
3. Verify API key has credits/quota available

---

## Quick Reference

**Backend (Render):**
- URL: `https://your-app.onrender.com`
- Root Directory: `backend`
- Build: `npm install`
- Start: `npm start`
- Env Var: `OPENAI_API_KEY`

**Frontend (Vercel):**
- URL: `https://your-app.vercel.app`
- Root Directory: `frontend`
- Build: `npm run build`
- Output: `dist`
- Env Var: `VITE_API_URL`

---

## Free Tier Limits

**Render (Backend):**
- ✅ Free tier: 750 hours/month
- ⚠️ Services sleep after 15 minutes of inactivity (first request will be slow)
- 💡 Consider upgrading for always-on service

**Vercel (Frontend):**
- ✅ Free tier: Unlimited deployments
- ✅ Always on (no sleeping)
- ✅ CDN included

---

## Next Steps After Deployment

1. ✅ Test your deployed app
2. ✅ Share the Vercel URL with others
3. ✅ Monitor usage in Render dashboard
4. ✅ Set up custom domain (optional, both platforms support it)

---

## Success Checklist

- [ ] Code pushed to GitHub
- [ ] Backend deployed to Render
- [ ] Backend health check works
- [ ] Frontend deployed to Vercel
- [ ] Frontend can connect to backend
- [ ] Can send messages and get responses
- [ ] App is working end-to-end!

---

**Congratulations! Your app is now live! 🎉**

