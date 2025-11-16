import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Test/Mock mode - set TEST_MODE=true in .env to bypass OpenAI API calls
const TEST_MODE = process.env.TEST_MODE === 'true';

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
  console.error('  OPENAI_API_KEY=sk-your-actual-api-key-here');
  console.error('');
} else {
  console.log('✅ OpenAI API key loaded from .env');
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

      let content = '';

      // Use mock response in TEST_MODE (no API calls, no charges)
      if (TEST_MODE) {
        console.log('🧪 TEST MODE: Using mock response (no OpenAI API call)');
        // Simple sentiment detection for testing
        const lowerText = text.toLowerCase();
        let mockSentiment = 'Neutral';
        if (lowerText.includes('happy') || lowerText.includes('good') || lowerText.includes('great') || lowerText.includes('love')) {
          mockSentiment = 'Positive';
        } else if (lowerText.includes('sad') || lowerText.includes('bad') || lowerText.includes('angry') || lowerText.includes('worried') || lowerText.includes('stressed')) {
          mockSentiment = 'Negative';
        }
        
        content = JSON.stringify({
          sentiment: mockSentiment,
          reply: mockSentiment === 'Positive' 
            ? "I'm glad to hear you're feeling good today. Keep that positive energy flowing!"
            : mockSentiment === 'Negative'
            ? "I hear you, and it's okay to feel this way. Take a deep breath. You're not alone in this feeling."
            : "I understand. Sometimes feelings are complex and that's perfectly normal. Thank you for sharing."
        });
      } else {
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

        content = completion.choices[0]?.message?.content || '';
      }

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
    console.error('Error details:', {
      message: error.message,
      status: error.status,
      code: error.code,
      type: error.constructor.name,
    });

    // Handle OpenAI API errors
    if (error instanceof OpenAI.APIError) {
      console.error('OpenAI API Error Details:', {
        status: error.status,
        code: error.code,
        message: error.message,
        type: error.type,
      });
      
      // Specific handling for quota errors
      if (error.status === 429 && error.message?.includes('quota')) {
        return res.status(500).json({
          error: 'OpenAI API quota exceeded. Please check your OpenAI account billing and add credits.',
          details: 'insufficient_quota',
          help: 'Visit https://platform.openai.com/account/billing to add credits',
        });
      }
      
      // Handle authentication errors
      if (error.status === 401) {
        return res.status(500).json({
          error: 'Invalid OpenAI API key. Please check your API key and try again.',
          details: 'invalid_api_key',
        });
      }
      
      return res.status(500).json({
        error: error.message || 'OpenAI API error. Please check your API key and try again.',
        details: error.code || error.type,
      });
    }

    res.status(500).json({
      error: error.message || 'Internal server error. Please try again later.',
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
  if (TEST_MODE) {
    console.log('🧪 TEST MODE ENABLED: Using mock responses (no OpenAI API calls, no charges)');
  } else if (!process.env.OPENAI_API_KEY) {
    console.error('⚠️  WARNING: OpenAI API key is missing. API calls will fail.');
    console.log('💡 TIP: Set TEST_MODE=true in .env to test without API calls');
  } else {
    console.log('✅ OpenAI API key configured');
  }
});
