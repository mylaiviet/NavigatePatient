# Navigate Live Coach

A real-time conversational coaching MVP that listens to microphone input, transcribes in real time, analyzes the conversation, and provides live coaching tips on screen (with optional TTS feedback).

## Features

- 🎤 **Real-time Speech-to-Text**: Uses OpenAI Whisper for accurate transcription
- 💬 **Live Coaching Tips**: AI-generated actionable coaching tips based on conversation analysis
- 📊 **Sentiment Analysis**: Color-coded sentiment indicators (positive/neutral/negative)
- 🔊 **Optional TTS Feedback**: Voice coaching tips enabled with a toggle
- 🎨 **Modern UI**: Clean, responsive interface built with Next.js and TailwindCSS
- ⚡ **Real-time Updates**: WebSocket-based communication for instant feedback

## Tech Stack

- **Frontend**: Next.js 14+ with TypeScript, TailwindCSS
- **Backend**: Node.js with Express
- **Real-time**: WebSocket (ws)
- **AI Services**: OpenAI API (Whisper for STT, GPT-4o-mini for coaching), Deepgram (TTS voice)
- **Audio**: WebRTC MediaRecorder API

## Prerequisites

- Node.js 20.9+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Deepgram API key ([Get one here](https://console.deepgram.com/signup))

## Setup

1. **Clone and install dependencies:**

```bash
npm install
```

2. **Set up environment variables:**

Create a `.env.local` file in the root directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_PROJECT=your_openai_project_id_optional
DEEPGRAM_API_KEY=your_deepgram_api_key_here
PORT=3003
NEXT_PUBLIC_WS_URL=ws://localhost:3003/ws
```

> **Important:** If your OpenAI API key begins with `sk-proj-` or `sk-pro-`, you **must** also supply the matching project ID via `OPENAI_PROJECT`. Project-based keys require both the key and project ID to work correctly. You can find your project ID in the [OpenAI dashboard](https://platform.openai.com/api-keys).

3. **Run the development servers:**

Terminal 1 - Backend server:
```bash
npm run server
```

Terminal 2 - Frontend:
```bash
npm run dev
```

4. **Open your browser:**

Navigate to [http://localhost:3002](http://localhost:3002)

## Usage

1. Click **"Start Session"** to begin recording
2. Grant microphone permissions when prompted
3. Speak naturally - your speech will be transcribed in real-time
4. Coaching tips will appear in the sidebar as you speak
5. Toggle **"AI Voice On"** to hear coaching tips read aloud
6. Click **"Stop Session"** when finished

## Project Structure

```
├── app/
│   ├── page.tsx          # Main frontend component
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── server/
│   └── index.js           # Express server with WebSocket
├── components/             # React components (future)
└── package.json
```

## How It Works

1. **Audio Capture**: Frontend captures microphone input using WebRTC MediaRecorder API
2. **Streaming**: Audio chunks are sent via WebSocket to the backend server
3. **Transcription**: Backend accumulates audio and periodically sends to OpenAI Whisper API
4. **Coaching Analysis**: Transcript is analyzed by GPT-4o-mini to generate coaching tips
5. **Real-time Updates**: Transcript and tips are sent back to frontend via WebSocket
6. **TTS (Optional)**: If enabled, the top coaching tip is converted to speech using Deepgram Voice and played

## API Endpoints

### WebSocket: `ws://localhost:3003/ws`

**Client → Server:**
- `{ type: 'start' }` - Initialize session
- `{ type: 'stop' }` - Stop session
- `{ type: 'get_tts', tips: [...] }` - Request TTS for tips
- Binary audio data - Audio chunks

**Server → Client:**
- `{ type: 'ready' }` - Session ready
- `{ type: 'transcript', text: '...', speaker: 'user' }` - New transcript
- `{ type: 'coaching', tips: [...], sentiment: '...' }` - Coaching tips
- Binary audio data - TTS audio

### REST: `GET /health`

Health check endpoint.

## Configuration

### Processing Interval

The backend processes audio every 3 seconds by default. This can be adjusted in `server/index.js`:

```javascript
const PROCESS_INTERVAL = 3000; // milliseconds
```

### Coaching Prompt

The coaching system prompt can be customized in `server/index.js`:

```javascript
content: `You are a live sales coach. Based on the transcript so far, generate 1-2 actionable coaching tips (max 10 words each). Focus on tone, pace, empathy, and objection handling. Return ONLY valid JSON: { "tips": ["tip1", "tip2"], "sentiment": "positive" | "neutral" | "negative" }`
```

## Deployment

### Vercel (Frontend)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Render/Railway (Backend)

1. Create a new Node.js service
2. Set build command: `npm install`
3. Set start command: `npm run server`
4. Add environment variables
5. Deploy

**Note**: For production, update WebSocket URL in `app/page.tsx` to match your backend URL.

## Limitations

- This MVP uses periodic processing (every 3 seconds) rather than true streaming for transcription
- Audio format is WebM/Opus (may vary by browser)
- No HIPAA compliance considerations (demo only)

## Future Enhancements

- [ ] True real-time streaming transcription
- [ ] Multi-speaker detection
- [ ] Conversation history persistence
- [ ] Export transcripts
- [ ] Custom coaching prompts
- [ ] Multiple voice options for TTS (Deepgram supports multiple Aura voices)

## License

ISC

## Support

For issues or questions, please open an issue on GitHub.
