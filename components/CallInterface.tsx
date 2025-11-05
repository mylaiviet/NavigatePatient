'use client';

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Mic, MicOff, Volume2, Clock } from "lucide-react";
import { useWebSocketContext } from "@/contexts/WebSocketContext";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CallInterfaceProps {
  onMuteToggle?: (muted: boolean) => void;
}

export const CallInterface = ({ onMuteToggle }: CallInterfaceProps) => {
      const {
        isRecording,
        callDuration,
        transcripts,
        connectionStatus,
        micLevel,
        errorMessage,
        startSession,
        stopSession,
      } = useWebSocketContext();

  const [muted, setMuted] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMuteToggle = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    onMuteToggle?.(newMuted);
    // TODO: Implement actual mute functionality with audio stream
  };

  const handleCallToggle = () => {
    if (isRecording) {
      stopSession();
    } else {
      startSession();
    }
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <div className="text-center space-y-6">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
          isRecording ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
        }`}>
          <div className={`h-2 w-2 rounded-full ${isRecording ? 'bg-success animate-pulse' : 'bg-muted-foreground'}`} />
          <span className="text-sm font-medium">
            {isRecording ? 'Call in Progress' : 'Not Recording'}
          </span>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span className="text-2xl font-mono font-semibold text-foreground">
              {formatTime(callDuration)}
            </span>
          </div>
        </div>

        {/* Mic Level Indicator */}
        {isRecording && (
          <div className="flex items-center justify-center gap-2">
            <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-100"
                style={{ width: `${micLevel * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">Mic Level</span>
          </div>
        )}

        <div className="flex items-center justify-center gap-4">
          <Button
            variant={muted ? "destructive" : "secondary"}
            size="lg"
            className="h-14 w-14 rounded-full"
            onClick={handleMuteToggle}
            disabled={!isRecording}
          >
            {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>

          <Button
            variant={isRecording ? "destructive" : "default"}
            size="lg"
            className="h-16 w-16 rounded-full"
            onClick={handleCallToggle}
          >
            <Phone className="h-6 w-6" />
          </Button>

          <Button
            variant="secondary"
            size="lg"
            className="h-14 w-14 rounded-full"
            disabled={!isRecording}
          >
            <Volume2 className="h-5 w-5" />
          </Button>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive font-medium">{errorMessage}</p>
            {errorMessage.includes('backend') || errorMessage.includes('connection') && (
              <p className="text-xs text-destructive/80 mt-1">
                Make sure the backend server is running: <code className="bg-destructive/10 px-1 rounded">npm run server</code>
              </p>
            )}
          </div>
        )}

        {/* Transcript Panel */}
        {transcripts.length > 0 && (
          <div className="pt-4 border-t border-border/50">
            <h4 className="text-xs font-semibold text-muted-foreground mb-3">LIVE TRANSCRIPT</h4>
            <ScrollArea className="h-32">
              <div className="space-y-2 text-left">
                {transcripts.slice(-5).map((entry, index) => (
                  <div
                    key={index}
                    className={`p-2 rounded text-xs ${
                      entry.speaker === 'user'
                        ? 'bg-primary/10 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <div className="font-semibold text-[10px] mb-1 uppercase">
                      {entry.speaker}
                    </div>
                    <div>{entry.text}</div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        <div className="pt-4 border-t border-border/50">
          <h4 className="text-xs font-semibold text-muted-foreground mb-3">CURRENT TOPIC</h4>
          <p className="text-sm font-medium text-foreground">
            {transcripts.length > 0 
              ? 'Discussion in progress...'
              : 'Waiting for conversation to begin...'
            }
          </p>
        </div>
      </div>
    </Card>
  );
};

