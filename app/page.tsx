'use client';

import { Header } from "@/components/Header";
import { PatientInfo } from "@/components/PatientInfo";
import { CallInterface } from "@/components/CallInterface";
import { CoachingPanel } from "@/components/CoachingPanel";
import { ScriptGuide } from "@/components/ScriptGuide";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WebSocketProvider } from "@/contexts/WebSocketContext";

const queryClient = new QueryClient();

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WebSocketProvider>
          <div className="min-h-screen bg-background">
            <Header />
            
            <main className="container mx-auto px-6 py-8">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Patient Info & Call Interface */}
                <div className="lg:col-span-1 space-y-6">
                  <PatientInfo />
                  <CallInterface />
                </div>

                {/* Middle Column - AI Coaching */}
                <div className="lg:col-span-1">
                  <CoachingPanel />
                </div>

                {/* Right Column - Script Guide */}
                <div className="lg:col-span-1">
                  <ScriptGuide />
                </div>
              </div>
            </main>

            <Toaster />
          </div>
        </WebSocketProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
