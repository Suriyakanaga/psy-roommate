# Psy-Roommate

An AI-powered emotional wellness companion for students in hostels/PGs. Psy-Roommate analyzes emotional sentiment and responds with a balanced, empathetic tone that blends empathy, friendly roommate energy, and mindfulness grounding.

## Features

- 🤖 **AI-Powered Analysis**: Uses GPT-4o-mini to detect sentiment (Positive/Neutral/Negative) and provide empathetic responses
- 💬 **Chat Interface**: Modern dark teal ChatGPT-style UI with smooth animations
- 🎨 **Mood Indicator**: Real-time sentiment badge with color-coded feedback
- 💾 **Persistent History**: All chat history saved in localStorage (survives page refresh)
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- 🛡️ **Safety Features**: Detects danger/self-harm keywords and provides appropriate support resources

## Project Structure

```
psy-roommate/
├── backend/          # Node.js + Express API server
│   ├── server.js     # Main server file
│   ├── package.json  # Backend dependencies
│   └── README.md     # Backend setup instructions
├── frontend/         # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx   # Main app component
│   │   ├── components/
│   │   │   ├── Chat.jsx      # Chat interface
│   │   │   └── MoodBadge.jsx # Sentiment indicator
│   │   └── styles.css        # Global styles
│   ├── package.json  # Frontend dependencies
│   └── README.md     # Frontend setup instructions
└── README.md         # This file
```

## Quick Start

### Prerequisites

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
  - Windows: Download and run the installer (includes npm automatically)
  - After installation, restart your terminal/PowerShell
  - Verify installation: `node --version` and `npm --version`
- **npm** (comes with Node.js)
- **OpenAI API key** ([Get one here](https://platform.openai.com/api-keys))

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Add your OpenAI API key to `.env`:
   ```
   OPENAI_API_KEY=your-api-key-here
   ```

5. Start the server:
   ```bash
   node server.js
   ```

   Server runs on `http://localhost:3000`

### Frontend Setup

1. Navigate to frontend directory (in a new terminal):
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Add backend URL to `.env`:
   ```
   VITE_API_URL=http://localhost:3000
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

   App opens at `http://localhost:5173`

## Deployment

### Backend on Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variable:** `OPENAI_API_KEY` (add your actual API key)
4. Deploy and copy the public URL

### Frontend on Vercel

1. Install Vercel CLI (optional):
   ```bash
   npm i -g vercel
   ```

2. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

3. Deploy:
   ```bash
   vercel
   ```

   Or connect your GitHub repository to [Vercel dashboard](https://vercel.com)

4. Add environment variable in Vercel:
   - Variable: `VITE_API_URL`
   - Value: Your Render backend URL (e.g., `https://your-backend.onrender.com`)

5. Redeploy to apply environment variable

## API Documentation

### POST /api/nudge

Analyzes emotional sentiment and returns an empathetic response.

**Request:**
```json
{
  "text": "I'm feeling really stressed about my exams"
}
```

**Response:**
```json
{
  "sentiment": "Negative",
  "reply": "I hear you. Exam stress is real and it's okay to feel overwhelmed. Take a deep breath and remember you're doing your best."
}
```

**Sentiment Values:**
- `Positive` - Green indicator (#3ad29f)
- `Neutral` - Yellow indicator (#f3c26b)
- `Negative` - Red indicator (#ff7b7b)

## Technology Stack

- **Backend:** Node.js, Express, OpenAI API (GPT-4o-mini)
- **Frontend:** React, Vite
- **Styling:** CSS with CSS Variables
- **Storage:** localStorage for chat history
- **Deployment:** Render (backend), Vercel (frontend)

## Safety & Support

Psy-Roommate includes safety features to detect danger/self-harm keywords. When detected, it provides appropriate support resources and encourages reaching out to trusted persons or emergency services.

**Important:** This is not a replacement for professional mental health services. If you're in crisis, please contact:
- Local emergency services
- Crisis helpline in your country
- A trusted friend, family member, or mental health professional

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

