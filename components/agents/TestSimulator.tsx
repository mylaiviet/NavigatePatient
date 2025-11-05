'use client';

import { useState } from 'react';

interface Message {
  role: 'agent' | 'patient';
  content: string;
  timestamp: number;
}

interface TestSimulatorProps {
  agentType: string;
  procedureType?: string;
  phase?: string;
}

/**
 * Test Simulator Component
 * 
 * Simulates conversations with virtual agents for testing and listening.
 */
export default function TestSimulator({ agentType, procedureType, phase }: TestSimulatorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [patientName, setPatientName] = useState('John');
  const [patientAge, setPatientAge] = useState('65');

  const simulateConversation = async () => {
    if (!procedureType && agentType === 'pre_post_procedure') {
      alert('Please select a procedure type first.');
      return;
    }

    setMessages([]);
    setIsPlaying(true);

    try {
      if (agentType === 'pre_post_procedure') {
        // Simulate pre/post procedure call
        const response = await fetch('/api/agents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentType: 'pre_post_procedure',
            method: 'call_patient',
            params: {
              procedure_type: procedureType,
              phase: phase,
              patient_profile: {
                name: patientName,
                age: parseInt(patientAge)
              }
            }
          })
        });

        const data = await response.json();
        if (data.success) {
          const agentMessage: Message = {
            role: 'agent',
            content: data.data,
            timestamp: Date.now()
          };
          setMessages([agentMessage]);

          // Simulate patient response
          setTimeout(() => {
            const patientMessage: Message = {
              role: 'patient',
              content: "Thank you, I understand. I'll make sure to follow the instructions.",
              timestamp: Date.now()
            };
            setMessages(prev => [...prev, patientMessage]);
            setIsPlaying(false);
          }, 2000);
        } else {
          alert(`Error: ${data.error}`);
          setIsPlaying(false);
        }
      } else if (agentType === 'eye_lens') {
        // Simulate eye lens explanation
        const topics = ['cataract', 'lens_implant', 'lasik', 'multifocal'];
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];

        const response = await fetch('/api/agents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentType: 'eye_lens',
            method: 'explain',
            params: {
              topic: randomTopic
            }
          })
        });

        const data = await response.json();
        if (data.success) {
          const agentMessage: Message = {
            role: 'agent',
            content: data.data,
            timestamp: Date.now()
          };
          setMessages([agentMessage]);
          setIsPlaying(false);
        } else {
          alert(`Error: ${data.error}`);
          setIsPlaying(false);
        }
      }
    } catch (error) {
      console.error('Error simulating conversation:', error);
      alert('Failed to simulate conversation. Please try again.');
      setIsPlaying(false);
    }
  };

  const playAgentResponse = async (message: Message) => {
    if (message.role !== 'agent') return;

    try {
      // Use the browser's built-in speech synthesis for TTS
      // This avoids the need for a separate API endpoint
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(message.content);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        speechSynthesis.speak(utterance);
      } else {
        console.warn('Browser speech synthesis not supported');
      }
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Test Configuration</h3>
        
        {agentType === 'pre_post_procedure' && (
          <div className="space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient Name
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter patient name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient Age
              </label>
              <input
                type="number"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter patient age"
              />
            </div>
          </div>
        )}

        <button
          onClick={simulateConversation}
          disabled={isPlaying}
          className={`w-full px-6 py-3 rounded-lg font-semibold text-white transition-all ${
            isPlaying
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600'
          }`}
        >
          {isPlaying ? 'Simulating...' : 'Simulate Conversation'}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Conversation</h3>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-gray-400 italic text-center py-8">
              Click "Simulate Conversation" to start
            </p>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg ${
                  message.role === 'agent'
                    ? 'bg-blue-50 text-blue-900'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-semibold text-xs mb-1 uppercase">
                      {message.role === 'agent' ? 'Virtual Agent' : 'Patient'}
                    </div>
                    <div>{message.content}</div>
                  </div>
                  {message.role === 'agent' && (
                    <button
                      onClick={() => playAgentResponse(message)}
                      className="ml-4 px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      🔊 Play
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

