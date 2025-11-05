'use client';

import { useState, useEffect } from 'react';

interface AgentSelectorProps {
  selectedAgent: string;
  onAgentChange: (agent: string) => void;
}

/**
 * Agent Selector Component
 * 
 * Dropdown to select between Pre/Post Procedure Agent and Eye Lens Agent.
 */
export default function AgentSelector({ selectedAgent, onAgentChange }: AgentSelectorProps) {
  const agents = [
    { value: 'pre_post_procedure', label: 'Pre/Post Procedure Agent' },
    { value: 'eye_lens', label: 'Eye Lens Education Agent' }
  ];

  return (
    <div className="mb-6">
      <label htmlFor="agent-select" className="block text-sm font-medium text-gray-700 mb-2">
        Select Agent
      </label>
      <select
        id="agent-select"
        value={selectedAgent}
        onChange={(e) => onAgentChange(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        {agents.map((agent) => (
          <option key={agent.value} value={agent.value}>
            {agent.label}
          </option>
        ))}
      </select>
    </div>
  );
}

