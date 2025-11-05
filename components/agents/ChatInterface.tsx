'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'agent';
  content: string;
  timestamp: number;
}

interface ChatInterfaceProps {
  agentType: string;
  procedureType?: string;
  phase?: string;
}

/**
 * Chat Interface Component
 * 
 * Interactive chat interface for talking with virtual agents.
 * Supports both text and voice input.
 */
export default function ChatInterface({ agentType, procedureType, phase }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      let response;
      
      if (agentType === 'pre_post_procedure') {
        // For pre/post procedure agent, this is more of a test scenario
        // In a real implementation, you'd handle patient questions differently
        response = await fetch('/api/agents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentType: 'pre_post_procedure',
            method: 'call_patient',
            params: {
              procedure_type: procedureType || 'cataract',
              phase: phase || 'pre',
              patient_profile: {
                name: 'Patient',
                age: 65
              }
            }
          })
        });
      } else if (agentType === 'eye_lens') {
        // Extract topic from user message
        const topic = text.toLowerCase().trim();
        response = await fetch('/api/agents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentType: 'eye_lens',
            method: 'explain',
            params: {
              topic: topic
            }
          })
        });
      }

      if (response) {
        const data = await response.json();
        if (data.success) {
          const agentMessage: Message = {
            role: 'agent',
            content: data.data,
            timestamp: Date.now()
          };
          setMessages(prev => [...prev, agentMessage]);

          // Auto-play TTS if browser supports it
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(data.data);
            utterance.rate = 0.9;
            utterance.pitch = 1.0;
            speechSynthesis.speak(utterance);
          }
        } else {
          const errorMessage: Message = {
            role: 'agent',
            content: `Error: ${data.error}`,
            timestamp: Date.now()
          };
          setMessages(prev => [...prev, errorMessage]);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: 'agent',
        content: 'Failed to get response. Please try again.',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  const handleVoiceInput = () => {
    // Voice input would integrate with existing WebSocket infrastructure
    // For now, show a placeholder
    alert('Voice input integration coming soon. This will use your existing WebSocket microphone setup.');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-gray-50 rounded-lg mb-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <p className="mb-2">Start a conversation with the virtual agent.</p>
            <p className="text-sm">
              {agentType === 'eye_lens' 
                ? 'Try asking about: cataract, lens implant, LASIK, multifocal, recovery, etc.'
                : 'Ask questions about your procedure or request information.'}
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-800 shadow'
                }`}
              >
                <div className="text-xs opacity-75 mb-1">
                  {message.role === 'user' ? 'You' : 'Agent'}
                </div>
                <div>{message.content}</div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-800 shadow px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Send
        </button>
        <button
          type="button"
          onClick={handleVoiceInput}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          title="Voice Input (Coming Soon)"
        >
          🎤
        </button>
      </form>
    </div>
  );
}

