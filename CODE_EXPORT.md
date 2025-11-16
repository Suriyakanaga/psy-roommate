# Psy-Roommate - Complete Code Export

## API Key Issue Analysis

**Problem Found:**
1. ❌ `.env` file is missing in the `backend/` directory
2. ❌ The backend server.js had duplicate `app.listen()` calls
3. ❌ No API key validation on startup

**Solution Applied:**
✅ Fixed backend server.js with proper API key validation
✅ Added startup warnings if API key is missing
✅ Added health check endpoint that reports API key status

**To Fix:**
1. Create `backend/.env` file with: `OPENAI_API_KEY=`[YOUR_OPENAI_API_KEY]`
2. Restart the backend server

---

## Complete Code Files

### Backend

#### backend/server.js
```javascript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Log API URL on startup
console.log('Backend API endpoints:');
console.log('  - GET  /              -> Status message');
console.log('  - GET  /health        -> Health check');
console.log('  - POST /api/nudge     -> Sentiment analysis');

// Initialize OpenAI
if (!process.env.OPENAI_API_KEY) {
  console.error('⚠️  ERROR: OPENAI_API_KEY is not set in environment variables!');
  console.error('Please create a .env file in the backend directory with:');
  console.error('  OPENAI_API_KEY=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');
  console.error('');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// System prompt for Psy-Roommate
const SYSTEM_PROMPT = `You are Psy-Roommate — a balanced, calm, supportive AI companion. Your tone blends empathy, friendly roommate energy, and mindfulness grounding.

Task:
Given the user's emotional message:
1) detect sentiment: Positive, Neutral, or Negative
2) produce a short, gentle, reflective reply (maximum 2 sentences)

Return ONLY JSON:
{
  "sentiment": "<Positive|Neutral|Negative>",
  "reply": "<short empathetic reply>"
}

Rules:
- No medical advice.
- If danger/self-harm → always:
  sentiment = Negative
  reply = "I'm really glad you told me this. You deserve support. If you feel unsafe at any moment, please reach out to a trusted person or your local emergency services. I'm here with you."
`;

// POST /api/nudge endpoint
app.post('/api/nudge', async (req, res) => {
  try {
    const { text } = req.body;

    // Validate input
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid input. Please provide a non-empty text string.',
      });
    }

    // Check for danger/self-harm keywords
    const dangerKeywords = ['suicide', 'kill myself', 'end it all', 'self harm', 'hurt myself', 'not want to live'];
    const lowerText = text.toLowerCase();
    const isDanger = dangerKeywords.some(keyword => lowerText.includes(keyword));

    let response;

    if (isDanger) {
      // Handle danger case
      response = {
        sentiment: 'Negative',
        reply: "I'm really glad you told me this. You deserve support. If you feel unsafe at any moment, please reach out to a trusted person or your local emergency services. I'm here with you.",
      };
    } else {
      // Check if API key is set
      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({
          error: 'OpenAI API key is not configured. Please set OPENAI_API_KEY in your .env file.',
        });
      }

      // Call OpenAI
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: text },
        ],
        temperature: 0.7,
        max_tokens: 150,
      });

      const content = completion.choices[0]?.message?.content || '';

      // Parse JSON response
      try {
        // Extract JSON from response (handle markdown code blocks if present)
        let jsonStr = content.trim();
        if (jsonStr.startsWith('```json')) {
          jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        } else if (jsonStr.startsWith('```')) {
          jsonStr = jsonStr.replace(/```\n?/g, '').trim();
        }

        response = JSON.parse(jsonStr);

        // Validate response structure
        if (!response.sentiment || !response.reply) {
          throw new Error('Invalid response structure');
        }

        // Ensure sentiment is one of the valid values
        if (!['Positive', 'Neutral', 'Negative'].includes(response.sentiment)) {
          response.sentiment = 'Neutral';
        }
      } catch (parseError) {
        console.error('Error parsing OpenAI response:', parseError);
        // Fallback response
        response = {
          sentiment: 'Neutral',
          reply: "I hear you. Take a moment to breathe. You're not alone in this feeling.",
        };
      }
    }

    res.json(response);
  } catch (error) {
    console.error('Error in /api/nudge:', error);

    // Handle OpenAI API errors
    if (error instanceof OpenAI.APIError) {
      return res.status(500).json({
        error: 'OpenAI API error. Please check your API key and try again.',
      });
    }

    res.status(500).json({
      error: 'Internal server error. Please try again later.',
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'psy-roommate-backend',
    apiKeyConfigured: !!process.env.OPENAI_API_KEY,
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.send('Psy-Roommate backend running.');
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Psy-Roommate backend running on port ${PORT}`);
  console.log(`📍 API: http://localhost:${PORT}`);
  if (!process.env.OPENAI_API_KEY) {
    console.error('⚠️  WARNING: OpenAI API key is missing. API calls will fail.');
  } else {
    console.log('✅ OpenAI API key configured');
  }
});
```

#### backend/package.json
```json
{
  "name": "psy-roommate-backend",
  "version": "1.0.0",
  "description": "Backend API for Psy-Roommate emotional wellness companion",
  "main": "server.js",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  },
  "keywords": ["ai", "wellness", "chatbot"],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "openai": "^4.20.1"
  }
}
```

#### backend/.env.example
```
OPENAI_API_KEY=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
```

---

### Frontend

#### frontend/src/App.jsx
```javascript
import { useState, useEffect } from 'react';
import Chat from './components/Chat';
import MoodBadge from './components/MoodBadge';

const STORAGE_KEY = 'psyroommate_v2';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Log API URL on startup (only in development)
if (import.meta.env.DEV) {
  console.log('Frontend API URL:', API_URL);
  console.log('Full endpoint:', `${API_URL}/api/nudge`);
}

function App() {
  const [messages, setMessages] = useState([]);
  const [sentiment, setSentiment] = useState('Neutral');
  const [isLoading, setIsLoading] = useState(false);

  // Load chat history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
          if (parsed.sentiment) {
            setSentiment(parsed.sentiment);
          }
        } else {
          // Show welcome message if no history
          setMessages([{
            id: 'welcome',
            role: 'assistant',
            text: "Welcome. Take a breath. What's the feeling that's visiting you today?",
            timestamp: Date.now(),
          }]);
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
        setMessages([{
          id: 'welcome',
          role: 'assistant',
          text: "Welcome. Take a breath. What's the feeling that's visiting you today?",
          timestamp: Date.now(),
        }]);
      }
    } else {
      // Show welcome message on first load
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        text: "Welcome. Take a breath. What's the feeling that's visiting you today?",
        timestamp: Date.now(),
      }]);
    }
  }, []);

  // Save to localStorage whenever messages or sentiment changes
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        messages,
        sentiment,
      }));
    }
  }, [messages, sentiment]);

  const handleSendMessage = async (text) => {
    if (!text.trim() || isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: text.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Add placeholder message
    const placeholderId = `loading-${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: placeholderId,
      role: 'assistant',
      text: '...',
      timestamp: Date.now(),
    }]);

    try {
      const response = await fetch(`${API_URL}/api/nudge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Validate response structure
      if (!data.reply || !data.sentiment) {
        throw new Error('Invalid response format from server');
      }

      // Replace placeholder with actual response
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === placeholderId
            ? {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                text: data.reply,
                timestamp: Date.now(),
              }
            : msg
        )
      );

      setSentiment(data.sentiment);
    } catch (error) {
      console.error('Error sending message:', error);
      console.error('API URL:', `${API_URL}/api/nudge`);
      
      // Show specific error message
      let errorMessage = "I'm having trouble connecting right now. Please try again in a moment.";
      
      const errorMsg = error?.message || String(error) || '';
      
      if (errorMsg.includes('Failed to fetch') || errorMsg.includes('NetworkError')) {
        errorMessage = "Unable to connect to the server. Please make sure the backend is running on " + API_URL;
      } else if (errorMsg.includes('Invalid response format')) {
        errorMessage = "The server returned an unexpected response format. Please check the backend logs.";
      } else if (errorMsg) {
        errorMessage = `Connection issue: ${errorMsg}`;
      }
      
      // Replace placeholder with error message
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === placeholderId
            ? {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                text: errorMessage,
                timestamp: Date.now(),
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear all chat history?')) {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        text: "Welcome. Take a breath. What's the feeling that's visiting you today?",
        timestamp: Date.now(),
      }]);
      setSentiment('Neutral');
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-box">PR</div>
            <div className="title-section">
              <h1>Psy-Roommate</h1>
              <p className="subtitle">Deep, reflective support — type safely</p>
            </div>
          </div>
          <div className="header-actions">
            <MoodBadge sentiment={sentiment} />
            <button className="clear-btn" onClick={handleClearChat}>
              Clear Chat
            </button>
          </div>
        </div>
      </header>
      <Chat
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
}

export default App;
```

#### frontend/src/components/Chat.jsx
```javascript
import { useState, useRef, useEffect } from 'react';

function Chat({ messages, onSendMessage, isLoading }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-window">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.role === 'user' ? 'message-user' : 'message-ai'}`}
          >
            <div className="message-bubble">
              {message.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="input-area" onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          className="input-textarea"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your feelings here..."
          rows={1}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="send-btn"
          disabled={!input.trim() || isLoading}
        >
          {isLoading ? 'Thinking...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

export default Chat;
```

#### frontend/src/components/MoodBadge.jsx
```javascript
function MoodBadge({ sentiment }) {
  const colorMap = {
    Positive: '#3ad29f',
    Neutral: '#f3c26b',
    Negative: '#ff7b7b',
  };

  const color = colorMap[sentiment] || colorMap.Neutral;

  return (
    <div className="mood-badge" style={{ '--mood-color': color }}>
      <div className="mood-indicator" style={{ backgroundColor: color }}></div>
      <span className="mood-label">{sentiment}</span>
    </div>
  );
}

export default MoodBadge;
```

#### frontend/src/main.jsx
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### frontend/src/styles.css
```css
:root {
  --bg: #0b0f13;
  --panel: #0f1720;
  --teal: #00c2a8;
  --muted: #9aa6af;
  --text: #e4e7eb;
  --text-secondary: #b8c5d1;
  --bubble-ai-start: #0a2a24;
  --bubble-ai-end: #0d3a32;
  --bubble-user: #1a2a3a;
  --border: #1e2832;
  --shadow: rgba(0, 194, 168, 0.2);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: var(--bg);
  color: var(--text);
  overflow: hidden;
}

#root {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: var(--bg);
}

/* Header */
.header {
  background: var(--panel);
  border-bottom: 1px solid var(--border);
  padding: 1rem 1.5rem;
  backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo-box {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, var(--teal), #00a892);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--bg);
  box-shadow: 0 4px 12px var(--shadow);
}

.title-section h1 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 0.25rem;
}

.subtitle {
  font-size: 0.875rem;
  color: var(--muted);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Mood Badge */
.mood-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

.mood-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 8px currentColor;
}

.mood-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
}

/* Clear Button */
.clear-btn {
  padding: 0.5rem 1rem;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-btn:hover {
  background: var(--panel);
  border-color: var(--teal);
  color: var(--teal);
}

/* Chat Container */
.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  padding: 1rem;
  overflow: hidden;
}

.chat-window {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  scroll-behavior: smooth;
}

.chat-window::-webkit-scrollbar {
  width: 8px;
}

.chat-window::-webkit-scrollbar-track {
  background: var(--bg);
}

.chat-window::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 4px;
}

.chat-window::-webkit-scrollbar-thumb:hover {
  background: var(--muted);
}

/* Messages */
.message {
  display: flex;
  margin-bottom: 0.5rem;
}

.message-user {
  justify-content: flex-end;
}

.message-ai {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 75%;
  padding: 0.875rem 1.125rem;
  border-radius: 18px;
  line-height: 1.5;
  word-wrap: break-word;
  font-size: 0.95rem;
}

.message-user .message-bubble {
  background: var(--bubble-user);
  color: var(--text);
  border-bottom-right-radius: 4px;
}

.message-ai .message-bubble {
  background: linear-gradient(135deg, var(--bubble-ai-start), var(--bubble-ai-end));
  color: var(--text);
  border: 1px solid rgba(0, 194, 168, 0.2);
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* Input Area */
.input-area {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  margin-top: 1rem;
  align-items: flex-end;
}

.input-textarea {
  flex: 1;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 0.875rem 1rem;
  color: var(--text);
  font-size: 0.95rem;
  font-family: inherit;
  resize: none;
  min-height: 44px;
  max-height: 200px;
  overflow-y: auto;
  outline: none;
  transition: border-color 0.2s;
}

.input-textarea:focus {
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(0, 194, 168, 0.1);
}

.input-textarea::placeholder {
  color: var(--muted);
}

.input-textarea:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.send-btn {
  padding: 0.875rem 1.5rem;
  background: linear-gradient(135deg, var(--teal), #00a892);
  border: none;
  border-radius: 12px;
  color: var(--bg);
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px var(--shadow);
  white-space: nowrap;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px var(--shadow);
}

.send-btn:active:not(:disabled) {
  transform: translateY(0);
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* Responsive Design */
@media (max-width: 768px) {
  .header {
    padding: 0.75rem 1rem;
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .logo-section {
    width: 100%;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .title-section h1 {
    font-size: 1.25rem;
  }

  .subtitle {
    font-size: 0.8rem;
  }

  .chat-container {
    padding: 0.5rem;
  }

  .message-bubble {
    max-width: 85%;
    font-size: 0.9rem;
    padding: 0.75rem 1rem;
  }

  .input-area {
    padding: 0.75rem;
    border-radius: 12px;
  }

  .send-btn {
    padding: 0.75rem 1.25rem;
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .logo-box {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }

  .title-section h1 {
    font-size: 1.1rem;
  }

  .mood-badge {
    padding: 0.4rem 0.75rem;
    font-size: 0.8rem;
  }

  .clear-btn {
    padding: 0.4rem 0.75rem;
    font-size: 0.8rem;
  }
}
```

#### frontend/package.json
```json
{
  "name": "psy-roommate-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"
  }
}
```

#### frontend/vite.config.js
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
});
```

#### frontend/index.html
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Psy-Roommate - Emotional Wellness Companion</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### frontend/.env.example
```
VITE_API_URL=http://localhost:3000
```

---

## Setup Instructions

### 1. Fix API Key Issue

**Create `backend/.env` file:**
```bash
cd backend
echo OPENAI_API_KEY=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 > .env
```

Or manually create the file with:
```
OPENAI_API_KEY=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
```

### 2. Start Backend
```bash
cd backend
npm install
node server.js
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## End of Code Export

