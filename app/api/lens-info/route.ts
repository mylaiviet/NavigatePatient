import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

/**
 * Lens Information API Endpoint
 * 
 * Returns IOL education content from virtual_agents data.
 */

export async function GET() {
  try {
    // Read lens_info.json from virtual_agents/data
    const dataPath = path.join(process.cwd(), 'virtual_agents', 'data', 'lens_info.json');
    
    if (fs.existsSync(dataPath)) {
      const fileContent = fs.readFileSync(dataPath, 'utf-8');
      const lensInfo = JSON.parse(fileContent);
      return NextResponse.json(lensInfo);
    } else {
      // Fallback data if file doesn't exist
      return NextResponse.json({
        cataract: "A cataract lens procedure replaces a cloudy natural lens with a clear artificial one. It is quick, painless, and vision usually improves within days.",
        monofocal: "Monofocal lenses provide clear vision at one distance (usually far). You may still need glasses for reading or intermediate tasks.",
        multifocal: "Multifocal lenses provide vision at multiple distances, reducing dependence on glasses for both near and far vision.",
        toric: "Toric lenses correct astigmatism in addition to nearsightedness or farsightedness, providing sharper vision.",
        recovery: "Most patients see improvement within 24-48 hours. Full recovery typically takes 4-6 weeks. Follow your doctor's drop schedule and avoid strenuous activities.",
      });
    }
  } catch (error) {
    console.error('Error loading lens info:', error);
    return NextResponse.json(
      { error: 'Failed to load lens information' },
      { status: 500 }
    );
  }
}

