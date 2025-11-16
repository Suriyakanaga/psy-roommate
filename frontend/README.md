# Psy-Roommate Frontend

React + Vite frontend for Psy-Roommate emotional wellness companion.

## Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Add your backend API URL to `.env`:
   ```
   VITE_API_URL=http://localhost:3000
   ```

   For production, use your deployed backend URL:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The app will open at `http://localhost:5173` by default.

## Build for Production

```bash
npm run build
```

This creates a `dist` folder with optimized production files.

## Deployment on Vercel

1. Install Vercel CLI (optional):
   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

   Or connect your GitHub repository to Vercel dashboard.

3. Configure environment variable:
   - Go to your project settings in Vercel
   - Add environment variable: `VITE_API_URL`
   - Set value to your deployed backend URL (e.g., `https://your-backend.onrender.com`)

4. Build settings (auto-detected by Vercel):
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

## Features

- Dark teal ChatGPT-style UI
- Real-time sentiment analysis
- Mood badge indicator
- Chat history persistence (localStorage)
- Responsive design for mobile and desktop
- Auto-scrolling chat window
- Auto-resizing text input

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: `http://localhost:3000`)






