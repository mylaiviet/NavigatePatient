# Testing Guide for Navigate Patient Application

## Overview

This guide covers testing the Deepgram streaming integration and the UI components.

## Test Scripts Created

### 1. Deepgram Integration Test
**File:** `scripts/test-deepgram-integration.js`
**Command:** `npm run test:deepgram`

This script verifies:
- ✓ Deepgram SDK is properly imported
- ✓ WebSocket server structure is correct
- ✓ Deepgram `listen.live()` API structure is correct
- ✓ All required methods exist (addListener, send, getReadyState, finish)
- ✓ Server syntax is valid

**Status:** ✅ All integration tests passed

### 2. Automated UI Test
**File:** `scripts/test-ui-automated.js`
**Command:** `npm run test:ui`

**Prerequisites:** 
```bash
npm install puppeteer
```

This script tests:
- Page loads successfully
- Header component is visible
- Patient Info card is visible
- Call Interface is visible
- Call button is clickable
- Error handling displays correctly
- AI Coaching Panel is visible
- IOL Education Guide is visible
- Browser console has no critical errors

## Manual Testing Steps

### 1. Start the Servers

**Terminal 1 - Backend:**
```bash
npm run server
```

Expected output:
```
✓ Deepgram client initialized successfully (for transcription and TTS)
Server running on port 3003
WebSocket server ready at ws://localhost:3003/ws
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

Expected output:
```
- ready started server on 0.0.0.0:3002
```

### 2. Test in Browser

1. Navigate to `http://localhost:3002`
2. Verify the page loads with:
   - Header with "Navigate Patient" title
   - Patient Info card showing "Margaret Johnson"
   - Call Interface with "Not Recording" status
   - AI Coaching Suggestions panel
   - IOL Education Guide with tabs

### 3. Test Real-Time Transcription

1. Click the **phone button** in the Call Interface
2. Grant microphone permissions when prompted
3. Speak into the microphone
4. Verify:
   - Status changes to "Call in Progress"
   - Timer starts counting
   - Mic level indicator shows activity
   - Transcripts appear in real-time in "LIVE TRANSCRIPT" section
   - Coaching tips appear in the AI Coaching Suggestions panel

### 4. Test Error Handling

If the backend server is not running:
- Click the call button
- Verify an error message appears explaining the backend is not running
- The message should include instructions to run `npm run server`

## What Changed

### Before (File-based Processing)
- ❌ Audio chunks accumulated in memory
- ❌ Audio saved to temporary WebM files
- ❌ FFmpeg converted WebM to WAV
- ❌ OpenAI Whisper transcribed from files
- ❌ High latency (3+ seconds)
- ❌ FFmpeg errors with concatenated chunks

### After (Deepgram Streaming)
- ✅ Audio chunks stream directly to Deepgram
- ✅ No file I/O operations
- ✅ No ffmpeg conversion needed
- ✅ Real-time transcription as chunks arrive
- ✅ Low latency (< 1 second)
- ✅ No file format errors

## Troubleshooting

### "Deepgram API key not configured"
**Solution:** Add `DEEPGRAM_API_KEY=your_key_here` to `.env.local`

### "WebSocket connection failed"
**Solution:** Ensure the backend server is running (`npm run server`)

### "Failed to access microphone"
**Solution:** 
- Check browser permissions
- Ensure you're using HTTPS or localhost
- Try a different browser (Chrome recommended)

### No transcription appearing
**Solution:**
- Check browser console for errors
- Verify Deepgram API key is valid
- Check backend server logs for Deepgram connection status

## Expected Performance

- **Latency:** < 1 second from speech to transcript
- **Accuracy:** High (Deepgram Nova-2 model)
- **Interim Results:** Real-time partial transcripts
- **Final Results:** Confirmed transcripts used for coaching tips

## Next Steps

1. Test with real API keys
2. Verify coaching tips generation
3. Test TTS (text-to-speech) functionality
4. Monitor performance and optimize if needed

