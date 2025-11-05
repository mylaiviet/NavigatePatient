/**
 * Topics API Route
 * 
 * Returns list of available topics from the lens knowledge base.
 */

import { NextResponse } from 'next/server';

const agentsBridge = require('../../../../lib/agents-bridge');

export async function GET() {
  try {
    const topics = await agentsBridge.getAvailableTopics();
    return NextResponse.json({ success: true, data: topics });
  } catch (error) {
    console.error('Topics API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

