'use client';

import { useState } from 'react';
import Link from 'next/link';

/**
 * Conversation data structure with transcript and metadata.
 */
interface Conversation {
  id: string;
  title: string;
  filename: string;
  provider: 'openai' | 'deepgram';
  dialogue: Array<{ role: string; text: string }>;
}

/**
 * Conversation data extracted from generate_lens_conversations.py
 */
const conversations: Conversation[] = [
  {
    id: '01_easy_patient',
    title: 'Easy Patient',
    filename: '01_easy_patient.mp3',
    provider: 'openai',
    dialogue: [
      { role: 'Navigator', text: 'Mr. Davis, based on your exam, you qualify for a premium lens that can help you see both near and far without glasses.' },
      { role: 'Patient', text: 'Oh, that sounds great. Does insurance cover it?' },
      { role: 'Navigator', text: 'The standard lens is covered, but the premium lens has an upgrade fee of about fifteen hundred dollars per eye. Many patients love the freedom from glasses.' },
      { role: 'Patient', text: 'Honestly, that sounds worth it. How do I sign up?' },
      { role: 'Navigator', text: 'Perfect, we\'ll note it in your chart and get you scheduled.' }
    ]
  },
  {
    id: '02_difficult_patient',
    title: 'Difficult Patient',
    filename: '02_difficult_patient.mp3',
    provider: 'openai',
    dialogue: [
      { role: 'Navigator', text: 'Mr. Lopez, we offer a premium lens that corrects both distance and reading vision.' },
      { role: 'Patient', text: 'So it\'s extra money, right? I\'m not paying more.' },
      { role: 'Navigator', text: 'I understand. Most people start there. The upgrade isn\'t required, but many choose it to avoid needing two pairs of glasses.' },
      { role: 'Patient', text: 'My friend got the regular one and says it\'s fine.' },
      { role: 'Navigator', text: 'That\'s true; the standard works for distance. You\'d still need readers — would that bother you day to day?' }
    ]
  },
  {
    id: '03_moderately_aware',
    title: 'Moderately Aware Patient',
    filename: '03_moderately_aware.mp3',
    provider: 'openai',
    dialogue: [
      { role: 'Patient', text: 'I saw ads for multifocal lenses — are those what you\'re talking about?' },
      { role: 'Navigator', text: 'Exactly, those lenses reduce dependence on glasses.' },
      { role: 'Patient', text: 'I heard they cause halos at night.' },
      { role: 'Navigator', text: 'Some people notice that at first, but most adapt quickly.' },
      { role: 'Patient', text: 'Okay, that sounds reasonable.' }
    ]
  },
  {
    id: '04_elderly_with_caregiver',
    title: 'Elderly Patient with Caregiver',
    filename: '04_elderly_with_caregiver.mp3',
    provider: 'deepgram',
    dialogue: [
      { role: 'Navigator', text: 'Mrs. Green, your vision could improve with a premium lens that helps with both reading and driving.' },
      { role: 'Caregiver', text: 'Mom, remember you said you hate your bifocals?' },
      { role: 'Mrs. Green', text: 'Yes, but will Medicare pay for it?' },
      { role: 'Navigator', text: 'Medicare covers the surgery itself, but the lens upgrade is a separate cost.' },
      { role: 'Caregiver', text: 'I can help with the cost if it helps her see better.' },
      { role: 'Mrs. Green', text: 'Well, if you think it\'s worth it …' }
    ]
  },
  {
    id: '05_time_pressed',
    title: 'Time-Pressed Patient',
    filename: '05_time_pressed.mp3',
    provider: 'deepgram',
    dialogue: [
      { role: 'Navigator', text: 'You\'re a candidate for a premium lens that can reduce your need for glasses.' },
      { role: 'Patient', text: 'I\'m in a rush — is this mandatory?' },
      { role: 'Navigator', text: 'Not at all. It\'s optional, but think of it as a once-in-a-lifetime choice since the lens stays with you forever.' },
      { role: 'Patient', text: 'Okay, can I get info to read later?' },
      { role: 'Navigator', text: 'Absolutely, I\'ll text you a summary and we can discuss at your pre-op.' }
    ]
  },
  {
    id: '06_skeptical',
    title: 'Skeptical Patient',
    filename: '06_skeptical.mp3',
    provider: 'deepgram',
    dialogue: [
      { role: 'Patient', text: 'Is this another add-on? Sounds like a sales pitch.' },
      { role: 'Navigator', text: 'Fair question. My job is to explain all options so you can decide what fits your vision goals.' },
      { role: 'Patient', text: 'Does my doctor actually recommend it?' },
      { role: 'Navigator', text: 'Yes, because your astigmatism can be corrected at the same time, improving sharpness.' },
      { role: 'Patient', text: 'Okay, if it\'s about quality not profit, I\'ll think on it.' }
    ]
  }
];

/**
 * Get color styling for different speaker roles.
 */
function getSpeakerColor(role: string): string {
  const colors: Record<string, string> = {
    'Navigator': 'bg-blue-50 text-blue-900 border-blue-200',
    'Patient': 'bg-green-50 text-green-900 border-green-200',
    'Caregiver': 'bg-purple-50 text-purple-900 border-purple-200',
    'Mrs. Green': 'bg-amber-50 text-amber-900 border-amber-200',
    'Patient1': 'bg-green-50 text-green-900 border-green-200',
    'Patient2': 'bg-amber-50 text-amber-900 border-amber-200'
  };
  return colors[role] || 'bg-gray-50 text-gray-900 border-gray-200';
}

/**
 * Lens Conversations Demo Page
 * 
 * Displays all 6 generated lens conversation audio files with full transcripts.
 * First 3 conversations use OpenAI TTS, next 3 use Deepgram TTS.
 */
export default function LensConversationsPage() {
  const [expandedTranscripts, setExpandedTranscripts] = useState<Set<string>>(new Set());

  const toggleTranscript = (id: string) => {
    const newExpanded = new Set(expandedTranscripts);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedTranscripts(newExpanded);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Lens Conversations Demo
          </h1>
          <p className="text-gray-600">
            Listen to 6 different conversation scenarios about premium lens options. 
            First 3 use OpenAI TTS, next 3 use Deepgram TTS.
          </p>
        </div>

        {/* Conversations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow"
            >
              {/* Conversation Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                    {conversation.title}
                  </h2>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        conversation.provider === 'openai'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {conversation.provider === 'openai' ? 'OpenAI TTS' : 'Deepgram TTS'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Audio Player */}
              <div className="mb-4">
                <audio
                  controls
                  className="w-full"
                  preload="metadata"
                >
                  <source 
                    src={`/lens_conversations/${conversation.filename}`} 
                    type="audio/mpeg" 
                  />
                  Your browser does not support the audio element.
                </audio>
                <p className="text-xs text-gray-500 mt-2">
                  Audio files are automatically saved to <code className="bg-gray-100 px-1 rounded">public/lens_conversations/</code>
                </p>
              </div>

              {/* Transcript Toggle */}
              <button
                onClick={() => toggleTranscript(conversation.id)}
                className="w-full text-left px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors mb-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-700">
                    {expandedTranscripts.has(conversation.id) ? 'Hide' : 'Show'} Full Transcript
                  </span>
                  <span className="text-gray-500">
                    {expandedTranscripts.has(conversation.id) ? '▲' : '▼'}
                  </span>
                </div>
              </button>

              {/* Transcript Display */}
              {expandedTranscripts.has(conversation.id) && (
                <div className="space-y-3 animate-fade-in">
                  <h3 className="font-semibold text-gray-700 mb-2">Full Transcript:</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {conversation.dialogue.map((line, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border-l-4 ${getSpeakerColor(line.role)}`}
                      >
                        <div className="font-semibold text-xs mb-1 uppercase tracking-wide">
                          {line.role}
                        </div>
                        <div className="text-sm leading-relaxed">{line.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Info Footer */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> To use this demo, run <code className="bg-blue-100 px-1 rounded">python generate_lens_conversations.py</code> first. 
            The script will automatically save files to <code className="bg-blue-100 px-1 rounded">public/lens_conversations/</code> where Next.js can serve them.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

