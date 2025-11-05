// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const { OpenAI } = require('openai');
const { createClient } = require('@deepgram/sdk');
const fs = require('fs');
const path = require('path');

// Initialize database
const db = require('./database');
db.initDatabase();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Initialize OpenAI client (optional - will fail gracefully if key is missing)
let openai = null;
try {
  if (process.env.OPENAI_API_KEY) {
    const apiKey = process.env.OPENAI_API_KEY.trim();
    
    // Validate project-based API keys require project ID
    const isProjectKey = apiKey.startsWith('sk-proj-') || apiKey.startsWith('sk-pro-');
    const projectId = process.env.OPENAI_PROJECT || process.env.OPENAI_PROJECT_ID;
    
    if (isProjectKey && !projectId) {
      console.error('❌ ERROR: Your OpenAI API key appears to be a project-based key (starts with sk-proj- or sk-pro-)');
      console.error('   Project-based keys require a matching project ID.');
      console.error('   Please add OPENAI_PROJECT=your_project_id to your .env.local file.');
      console.error('   You can find your project ID in the OpenAI dashboard: https://platform.openai.com/api-keys');
      console.error('');
      console.error('   Example:');
      console.error('   OPENAI_API_KEY=sk-proj-...');
      console.error('   OPENAI_PROJECT=proj_abc123xyz');
      throw new Error('Project-based API key requires OPENAI_PROJECT environment variable');
    }
    
    if (isProjectKey && projectId) {
      console.log(`✓ Detected project-based API key (requires project ID)`);
    }
    
    const openaiConfig = {
      apiKey: apiKey,
    };

    if (process.env.OPENAI_ORG) {
      openaiConfig.organization = process.env.OPENAI_ORG;
    }

    if (projectId) {
      openaiConfig.project = projectId.trim();
    }

    openai = new OpenAI(openaiConfig);
    const openaiDetails = [
      projectId ? `project ${projectId.trim()}` : null,
      process.env.OPENAI_ORG ? `org ${process.env.OPENAI_ORG}` : null,
    ].filter(Boolean);
    console.log(`✓ OpenAI client initialized${openaiDetails.length ? ` (${openaiDetails.join(', ')})` : ''}`);
  } else {
    console.warn('Warning: OPENAI_API_KEY not set. Transcription and coaching features will not work.');
  }
} catch (error) {
  console.error('Error initializing OpenAI client:', error.message);
  if (!error.message.includes('Project-based')) {
    console.error('   This may prevent the server from starting. Please check your .env.local configuration.');
  }
}

// Initialize Deepgram client for transcription and TTS (required)
let deepgram = null;
try {
  if (process.env.DEEPGRAM_API_KEY) {
    deepgram = createClient(process.env.DEEPGRAM_API_KEY);
    console.log('✓ Deepgram client initialized successfully (for transcription and TTS)');
  } else {
    console.warn('Warning: DEEPGRAM_API_KEY not set. Real-time transcription and TTS features will not work.');
  }
} catch (error) {
  console.error('Error initializing Deepgram client:', error.message);
}

// Store active sessions
const sessions = new Map();

// Middleware
app.use(express.json());
app.use(express.static('public'));

/**
 * Handle WebSocket connections from frontend.
 * Manages real-time audio streaming and coaching feedback.
 *
 * @param {WebSocket} ws - WebSocket connection from client.
 */
  wss.on('connection', (ws) => {
  console.log('Client connected');
  const sessionId = Date.now().toString();
  let transcriptBuffer = '';
  let deepgramConnection = null;

  // Create session in database
  db.createOrUpdateSession(sessionId);

  // Initialize Deepgram live transcription connection
  if (!deepgram) {
    ws.send(JSON.stringify({
      type: 'error',
      message: 'Deepgram API key not configured. Please set DEEPGRAM_API_KEY environment variable.',
    }));
    return;
  }

  try {
    // Create Deepgram live transcription connection
    deepgramConnection = deepgram.listen.live({
      model: 'nova-2',
      language: 'en-US',
      smart_format: true,
      interim_results: true,
      punctuate: true,
    });

    // Handle Deepgram connection events
    deepgramConnection.addListener('open', () => {
      console.log(`Deepgram connection opened for session ${sessionId}`);
    });

    deepgramConnection.addListener('error', (error) => {
      console.error('Deepgram connection error:', error);
      ws.send(JSON.stringify({
        type: 'error',
        message: `Deepgram transcription error: ${error.message || 'Unknown error'}`,
      }));
    });

    // Handle transcription results from Deepgram
    deepgramConnection.addListener('transcriptReceived', (transcription) => {
      try {
        const data = JSON.parse(transcription);
        const transcript = data.channel?.alternatives?.[0]?.transcript;
        const isFinal = data.is_final;

        if (transcript && transcript.trim()) {
          // Only process final transcripts for coaching
          if (isFinal) {
            transcriptBuffer += transcript + ' ';

            // Update session transcript buffer
            const session = sessions.get(sessionId);
            if (session) {
              session.transcriptBuffer = transcriptBuffer;
            }

            // Save transcript to database
            const timestamp = Date.now();
            db.saveTranscript(sessionId, transcript, 'user', timestamp);

            // Send transcript to client
            ws.send(JSON.stringify({
              type: 'transcript',
              text: transcript,
              speaker: 'user',
            }));

            // Generate coaching tips using OpenAI GPT-4o-mini (if OpenAI is available)
            if (openai) {
              generateCoachingTips(transcriptBuffer, ws, sessionId).catch(err => {
                console.error('Error generating coaching tips:', err);
              });
            }
          } else {
            // Send interim results to client for real-time feedback
            ws.send(JSON.stringify({
              type: 'transcript',
              text: transcript,
              speaker: 'user',
              isInterim: true,
            }));
          }
        }
      } catch (error) {
        console.error('Error processing Deepgram transcript:', error);
      }
    });

    deepgramConnection.addListener('close', () => {
      console.log(`Deepgram connection closed for session ${sessionId}`);
    });

  } catch (error) {
    console.error('Error creating Deepgram connection:', error);
    ws.send(JSON.stringify({
      type: 'error',
      message: `Failed to initialize transcription: ${error.message}`,
    }));
    return;
  }

  sessions.set(sessionId, {
    ws,
    transcriptBuffer,
    deepgramConnection,
  });

  /**
   * Generate coaching tips from transcript using OpenAI GPT-4o-mini.
   *
   * @param {string} transcriptBuffer - Accumulated transcript text.
   * @param {WebSocket} ws - WebSocket connection to client.
   * @param {string} sessionId - Session identifier.
   */
  const generateCoachingTips = async (transcriptBuffer, ws, sessionId) => {
    if (!openai) {
      return; // OpenAI not available, skip coaching tips
    }

    try {
      const coachingResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a live sales coach. Based on the transcript so far, generate 1-2 actionable coaching tips (max 10 words each). Focus on tone, pace, empathy, and objection handling. Return ONLY valid JSON: { "tips": ["tip1", "tip2"], "sentiment": "positive" | "neutral" | "negative" }`,
          },
          {
            role: 'user',
            content: `Transcript so far: "${transcriptBuffer}"\n\nGenerate coaching tips based on this conversation.`,
          },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const coachingData = JSON.parse(coachingResponse.choices[0].message.content);
      const tips = coachingData.tips || [];
      const sentiment = coachingData.sentiment || 'neutral';
      
      // Save coaching tips to database
      db.saveCoachingTips(sessionId, tips, sentiment, Date.now());
      
      // Send coaching tips to client
      ws.send(JSON.stringify({
        type: 'coaching',
        tips: tips,
        sentiment: sentiment,
      }));
    } catch (error) {
      console.error('Error generating coaching tips:', error);
      // Don't send error to client for coaching tips failure - transcription still works
    }
  };

  // Handle incoming messages from client
  ws.on('message', async (data) => {
    try {
      // Check if message is binary (audio) or text (JSON)
      if (Buffer.isBuffer(data) && data.length > 0) {
        // Check if it's likely JSON (starts with { or [)
        const firstChar = data[0];
        if (firstChar === 0x7B || firstChar === 0x5B) {
          // It's JSON, parse it
          const message = JSON.parse(data.toString());
          await handleTextMessage(message);
        } else {
          // Binary audio data - forward directly to Deepgram
          if (deepgramConnection && deepgramConnection.getReadyState() === 1) { // OPEN
            deepgramConnection.send(data);
          } else {
            console.warn('Deepgram connection not ready, dropping audio chunk');
          }
        }
      } else {
        // Text messages
        const message = JSON.parse(data.toString());
        await handleTextMessage(message);
      }
    } catch (error) {
      console.error('Error handling message:', error);
      ws.send(JSON.stringify({
        type: 'error',
        message: error.message,
      }));
    }
  });

  /**
   * Handle text-based WebSocket messages.
   *
   * @param {Object} message - Parsed JSON message.
   */
  const handleTextMessage = async (message) => {
    try {
      if (message.type === 'start') {
        transcriptBuffer = '';
        // Reset transcript buffer in session
        const session = sessions.get(sessionId);
        if (session) {
          session.transcriptBuffer = '';
        }
        ws.send(JSON.stringify({ type: 'ready' }));
      } else if (message.type === 'stop') {
        // Close Deepgram connection gracefully
        if (deepgramConnection) {
          try {
            deepgramConnection.finish();
          } catch (error) {
            console.error('Error closing Deepgram connection:', error);
          }
        }
        ws.send(JSON.stringify({ type: 'stopped' }));
      } else if (message.type === 'get_tts') {
        // Generate TTS for the first coaching tip using Deepgram
        try {
          if (!deepgram) {
            ws.send(JSON.stringify({
              type: 'error',
              message: 'Deepgram API key not configured. Please set DEEPGRAM_API_KEY environment variable.',
            }));
            return;
          }

          const tips = message.tips || [];
          if (tips.length > 0) {
            // Deepgram TTS - streaming response
            // Available models: aura-asteria-en, aura-luna-en, aura-stella-en, aura-athena-en, aura-hera-en, aura-orion-en, aura-arcas-en, aura-perseus-en, aura-angus-en, aura-orpheus-en, aura-zeus-en
            const { result, error } = await deepgram.speak.request(tips[0], {
              model: 'aura-asteria-en', // Fast, natural voice model (female)
              encoding: 'linear16',
              container: 'wav',
            });

            if (error) {
              throw error;
            }

            // Get the audio stream
            const audioBuffer = await result.getStream();
            const chunks = [];
            
            for await (const chunk of audioBuffer) {
              chunks.push(chunk);
            }
            
            // Combine chunks and send as binary
            const ttsBuffer = Buffer.concat(chunks);
            ws.send(ttsBuffer);
          }
        } catch (error) {
          console.error('Error generating TTS:', error);
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Failed to generate TTS',
          }));
        }
      }
    } catch (error) {
      console.error('Error in handleTextMessage:', error);
      ws.send(JSON.stringify({
        type: 'error',
        message: error.message,
      }));
    }
  };

  ws.on('close', () => {
    console.log('Client disconnected');
    // Close Deepgram connection if still open
    if (deepgramConnection) {
      try {
        deepgramConnection.finish();
      } catch (error) {
        console.error('Error closing Deepgram connection on WebSocket close:', error);
      }
    }
    sessions.delete(sessionId);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API endpoint to get all sessions
app.get('/api/sessions', (req, res) => {
  try {
    const sessions = db.getAllSessions();
    res.json({ sessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// API endpoint to get a specific session with transcripts and coaching tips
app.get('/api/sessions/:sessionId', (req, res) => {
  try {
    const session = db.getSession(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json({ session });
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

const PORT = process.env.PORT || 3003;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready at ws://localhost:${PORT}/ws`);
  console.log(`Database: ${path.join(__dirname, 'coaching_data.db')}`);
});

// Graceful shutdown - close database connection
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  db.closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  db.closeDatabase();
  process.exit(0);
});
