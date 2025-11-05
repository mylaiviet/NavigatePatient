'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3003/ws';
const AUDIO_CHUNK_INTERVAL_MS = 250;

export interface TranscriptEntry {
  text: string;
  speaker: 'user' | 'ai';
  timestamp: number;
}

export interface CoachingTip {
  text: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  timestamp: number;
  priority?: 'high' | 'medium' | 'low';
}

export function useWebSocket() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [coachingTips, setCoachingTips] = useState<CoachingTip[]>([]);
  const [aiVoiceEnabled, setAiVoiceEnabled] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [currentTopic, setCurrentTopic] = useState<string>('');

  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const callDurationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const initializeMicrophone = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(event.data);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      return true;
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setErrorMessage('Failed to access microphone. Please check permissions.');
      return false;
    }
  }, []);

  const monitorMicLevel = useCallback(() => {
    if (!analyserRef.current) return;

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

    const updateLevel = () => {
      if (!analyserRef.current) {
        animationFrameRef.current = null;
        return;
      }

      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const recordingActive = mediaRecorderRef.current?.state === 'recording';
      setMicLevel(recordingActive ? Math.min(average / 128, 1) : 0);

      if (recordingActive) {
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      } else {
        animationFrameRef.current = null;
      }
    };

    animationFrameRef.current = requestAnimationFrame(updateLevel);
  }, []);

  const connectWebSocket = useCallback(() => {
    return new Promise<WebSocket>((resolve, reject) => {
      const ws = new WebSocket(WS_URL);
      let settled = false;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnectionStatus('connected');
        ws.send(JSON.stringify({ type: 'start' }));
        if (!settled) {
          settled = true;
          resolve(ws);
        }
      };

      ws.onmessage = async (event) => {
        try {
          if (event.data instanceof Blob || event.data instanceof ArrayBuffer) {
            const blob = event.data instanceof Blob ? event.data : new Blob([event.data], { type: 'audio/wav' });
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            audio.onended = () => URL.revokeObjectURL(audioUrl);
            audio.onerror = () => URL.revokeObjectURL(audioUrl);
            await audio.play().catch(err => {
              console.error('Error playing audio:', err);
              URL.revokeObjectURL(audioUrl);
            });
          } else {
            const message = JSON.parse(event.data);

            if (message.type === 'ready') {
              console.log('Server ready');
            } else if (message.type === 'transcript') {
              setTranscripts((prev) => [
                ...prev,
                {
                  text: message.text,
                  speaker: message.speaker || 'user',
                  timestamp: Date.now(),
                },
              ]);
            } else if (message.type === 'coaching') {
              const newTips: CoachingTip[] = message.tips.map((tip: string) => ({
                text: tip,
                sentiment: message.sentiment || 'neutral',
                timestamp: Date.now(),
                priority: message.priority || (message.sentiment === 'negative' ? 'high' : message.sentiment === 'positive' ? 'low' : 'medium'),
              }));
              setCoachingTips((prev) => [...newTips, ...prev]);

              if (aiVoiceEnabled && newTips.length > 0) {
                ws.send(JSON.stringify({
                  type: 'get_tts',
                  tips: newTips.map(t => t.text),
                }));
              }
            } else if (message.type === 'error') {
              console.error('Server error:', message.message);
              setErrorMessage(message.message);
              setTimeout(() => setErrorMessage(null), 10000);
            }
          }
        } catch (error) {
          console.error('Error parsing message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        if (!settled) {
          settled = true;
          reject(new Error('Failed to connect to the coaching server. Please check the backend status.'));
        }
        setConnectionStatus('disconnected');
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        if (!settled) {
          settled = true;
          reject(new Error('WebSocket connection closed before it was ready.'));
        }
        setConnectionStatus('disconnected');
      };

      wsRef.current = ws;
    });
  }, [aiVoiceEnabled]);

  const startSession = useCallback(async () => {
    if (isRecording) return;

    const micReady = await initializeMicrophone();
    if (!micReady) return;

    setConnectionStatus('connecting');
    setCallDuration(0);

    try {
      const ws = await connectWebSocket();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
        try {
          mediaRecorderRef.current.start(AUDIO_CHUNK_INTERVAL_MS);
          setIsRecording(true);
          monitorMicLevel();

          // Start call duration timer
          callDurationIntervalRef.current = setInterval(() => {
            setCallDuration(prev => prev + 1);
          }, 1000);
        } catch (startError) {
          console.error('Error starting media recorder:', startError);
          setErrorMessage('Failed to start microphone recording. Please try again.');
          setTimeout(() => setErrorMessage(null), 10000);
          await stopSession();
          return;
        }
      }
      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to start WebSocket session:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to connect to the server.');
      setTimeout(() => setErrorMessage(null), 10000);
      await stopSession();
    }
  }, [isRecording, initializeMicrophone, connectWebSocket, monitorMicLevel]);

  const stopSession = useCallback(async () => {
    const recorder = mediaRecorderRef.current;
    const socket = wsRef.current;

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (callDurationIntervalRef.current) {
      clearInterval(callDurationIntervalRef.current);
      callDurationIntervalRef.current = null;
    }

    if (recorder) {
      if (recorder.state !== 'inactive') {
        try {
          await new Promise<void>((resolve) => {
            const handleStop = () => {
              recorder.removeEventListener('stop', handleStop);
              resolve();
            };
            recorder.addEventListener('stop', handleStop, { once: true });
            recorder.stop();
          });
        } catch (error) {
          console.error('Error stopping media recorder:', error);
        }
      }

      recorder.stream.getTracks().forEach(track => track.stop());
      mediaRecorderRef.current = null;
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify({ type: 'stop' }));
      } catch (error) {
        console.error('Error notifying server about stop:', error);
      }
      socket.close();
    } else if (socket && socket.readyState === WebSocket.CONNECTING) {
      socket.close();
    }

    wsRef.current = null;

    if (audioContextRef.current) {
      try {
        await audioContextRef.current.close();
      } catch (error) {
        console.error('Error closing audio context:', error);
      }
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setIsRecording(false);
    setConnectionStatus('disconnected');
    setMicLevel(0);
    setCallDuration(0);
  }, []);

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, [stopSession]);

  return {
    isRecording,
    transcripts,
    coachingTips,
    aiVoiceEnabled,
    setAiVoiceEnabled,
    micLevel,
    connectionStatus,
    errorMessage,
    callDuration,
    currentTopic,
    setCurrentTopic,
    startSession,
    stopSession,
  };
}

