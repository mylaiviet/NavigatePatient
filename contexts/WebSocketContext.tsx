'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useWebSocket, TranscriptEntry, CoachingTip } from '@/hooks/use-websocket';

interface WebSocketContextType {
  isRecording: boolean;
  transcripts: TranscriptEntry[];
  coachingTips: CoachingTip[];
  aiVoiceEnabled: boolean;
  setAiVoiceEnabled: (enabled: boolean) => void;
  micLevel: number;
  connectionStatus: 'disconnected' | 'connecting' | 'connected';
  errorMessage: string | null;
  callDuration: number;
  currentTopic: string;
  setCurrentTopic: (topic: string) => void;
  startSession: () => Promise<void>;
  stopSession: () => Promise<void>;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const ws = useWebSocket();

  return (
    <WebSocketContext.Provider value={ws}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider');
  }
  return context;
}

