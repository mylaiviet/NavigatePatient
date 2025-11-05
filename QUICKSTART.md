# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### 1. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_PROJECT=your_openai_project_id_optional
DEEPGRAM_API_KEY=your_deepgram_api_key_here
PORT=3002
```

> **Note:** If your OpenAI API key starts with `sk-proj-` or `sk-pro-`, you **must** add `OPENAI_PROJECT=your_project_id` to your `.env.local` file. Find your project ID in the [OpenAI dashboard](https://platform.openai.com/api-keys).

**Get your API keys:**
- OpenAI: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- Deepgram: [https://console.deepgram.com/signup](https://console.deepgram.com/signup)

### 2. Start the Servers

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 3. Open Your Browser

Navigate to: [http://localhost:3000](http://localhost:3000)

## 🎯 Using the App

1. Click **"Start Session"** button
2. Grant microphone permissions
3. Start speaking - your speech will be transcribed in real-time
4. Coaching tips will appear in the sidebar
5. Toggle **"AI Voice On"** to hear tips read aloud
6. Click **"Stop Session"** when done

## 🔧 Troubleshooting

### "Failed to access microphone"
- Check browser permissions
- Ensure you're using HTTPS or localhost
- Try a different browser (Chrome/Firefox recommended)

### "WebSocket connection failed"
- Make sure the backend server is running on port 3002
- Check that port 3002 is not blocked by firewall
- Verify OPENAI_API_KEY is set correctly

### "OpenAI API error"
- Verify your API key is valid
- Check your OpenAI account has credits
- Ensure you have access to: Whisper and GPT-4o-mini models
- **If your key starts with `sk-proj-` or `sk-pro-`**: You must also set `OPENAI_PROJECT` in your `.env.local` file with the matching project ID
- **"Project-based API key requires OPENAI_PROJECT"**: Add `OPENAI_PROJECT=your_project_id` to `.env.local` (find project ID in OpenAI dashboard)

### "Deepgram TTS error"
- Verify your Deepgram API key is valid
- Check your Deepgram account has credits
- Ensure you have access to Aura voice models

## 📝 Notes

- Audio is processed every 3 seconds (not true real-time)
- First transcription may take longer (model initialization)
- TTS uses Deepgram Voice (Aura models) - fast and natural
- Works best with Chrome or Firefox browsers

## 🎨 Customization

Edit the coaching prompt in `server/index.js` (line ~87) to customize coaching style.

Adjust processing interval in `server/index.js` (line ~50) to change transcription frequency.
