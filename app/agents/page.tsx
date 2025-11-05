'use client';

import { useState } from 'react';
import AgentSelector from '../../components/agents/AgentSelector';
import ProcedureConfig from '../../components/agents/ProcedureConfig';
import TestSimulator from '../../components/agents/TestSimulator';
import ChatInterface from '../../components/agents/ChatInterface';

/**
 * Virtual Agents Page
 * 
 * Main UI for interacting with virtual agents.
 * Features two modes: Test/Listen and Chat.
 */
export default function AgentsPage() {
  const [activeTab, setActiveTab] = useState<'test' | 'chat'>('test');
  const [selectedAgent, setSelectedAgent] = useState<string>('pre_post_procedure');
  const [procedureType, setProcedureType] = useState<string>('');
  const [phase, setPhase] = useState<string>('pre');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Virtual Agents
          </h1>
          <a
            href="/"
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            ← Back to Live Coach
          </a>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-6xl mx-auto mb-6">
          <div className="flex space-x-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('test')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'test'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Test/Listen
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'chat'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Chat
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6">
            {/* Agent Selection */}
            <AgentSelector
              selectedAgent={selectedAgent}
              onAgentChange={setSelectedAgent}
            />

            {/* Procedure Configuration (only for Pre/Post Procedure Agent) */}
            {selectedAgent === 'pre_post_procedure' && (
              <ProcedureConfig
                procedureType={procedureType}
                phase={phase}
                onProcedureChange={setProcedureType}
                onPhaseChange={setPhase}
              />
            )}

            {/* Tab Content */}
            <div className="mt-6">
              {activeTab === 'test' ? (
                <TestSimulator
                  agentType={selectedAgent}
                  procedureType={procedureType}
                  phase={phase}
                />
              ) : (
                <ChatInterface
                  agentType={selectedAgent}
                  procedureType={procedureType}
                  phase={phase}
                />
              )}
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="max-w-6xl mx-auto mt-8">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <h3 className="font-semibold text-blue-900 mb-2">About Virtual Agents</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>
                <strong>Pre/Post Procedure Agent:</strong> Calls patients 7 days before and 1-2 days after medical procedures.
              </li>
              <li>
                <strong>Eye Lens Education Agent:</strong> Provides educational information about eye lens procedures and options.
              </li>
              <li>
                <strong>Test/Listen Mode:</strong> Simulate conversations and listen to agent responses.
              </li>
              <li>
                <strong>Chat Mode:</strong> Interactive conversation with the agents.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

