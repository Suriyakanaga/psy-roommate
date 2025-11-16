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






