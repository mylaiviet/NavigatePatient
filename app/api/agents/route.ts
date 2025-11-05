/**
 * Main Agent API Route
 * 
 * Handles requests to interact with Python virtual agents.
 * Supports both Pre/Post Procedure Agent and Eye Lens Agent.
 */

import { NextRequest, NextResponse } from 'next/server';

// Use lib directory for better Next.js compatibility
const agentsBridge = require('../../../lib/agents-bridge');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agentType, method, params } = body;

    if (!agentType || !method) {
      return NextResponse.json(
        { error: 'agentType and method are required' },
        { status: 400 }
      );
    }

    // Map frontend agent types to Python agent types
    const pythonAgentType = agentType === 'pre_post_procedure' 
      ? 'pre_post_procedure' 
      : agentType === 'eye_lens' 
        ? 'eye_lens' 
        : null;

    if (!pythonAgentType) {
      return NextResponse.json(
        { error: `Unknown agent type: ${agentType}` },
        { status: 400 }
      );
    }

    const result = await agentsBridge.callPythonAgent(pythonAgentType, method, params || {});

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Agent API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

