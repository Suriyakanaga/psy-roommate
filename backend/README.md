# Psy-Roommate Backend

Backend API server for Psy-Roommate emotional wellness companion.

## Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Add your OpenAI API key to `.env`:
   ```
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

5. Start the server:
   ```bash
   node server.js
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

The server will run on `http://localhost:3000` by default.

## API Endpoints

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
- `Positive`
- `Neutral`
- `Negative`

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "psy-roommate-backend"
}
```

## Deployment on Render

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variable:** `OPENAI_API_KEY` (add your actual API key)
4. Deploy and copy the public URL for frontend configuration

## Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required)
- `PORT` - Server port (default: 3000)






