/**
 * Procedures API Route
 * 
 * Returns list of available procedures from the procedure scripts.
 */

import { NextResponse } from 'next/server';

const agentsBridge = require('../../../../lib/agents-bridge');

export async function GET() {
  try {
    const procedures = await agentsBridge.getAvailableProcedures();
    return NextResponse.json({ success: true, data: procedures });
  } catch (error) {
    console.error('Procedures API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

