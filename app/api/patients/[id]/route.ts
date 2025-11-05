import { NextRequest, NextResponse } from 'next/server';

/**
 * Patient Data API Endpoint
 * 
 * Fetches patient information for display in PatientInfo component.
 * Currently returns mock data. In production, this would connect to a database.
 */

// Mock patient database (replace with actual database connection)
const mockPatients: Record<string, any> = {
  'NP-2024-4892': {
    name: "Margaret Johnson",
    patientId: "NP-2024-4892",
    age: 68,
    diagnosis: "Bilateral Cataracts",
    phone: "(555) 123-4567",
    insurance: "Medicare - Verified",
    notes: [
      "Concerned about night driving",
      "Active lifestyle, enjoys reading",
      "Daughter helping with decision"
    ]
  },
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patientId = params.id;

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

    // In production, fetch from database
    // const patient = await db.patients.findUnique({ where: { id: patientId } });
    
    const patient = mockPatients[patientId];

    if (!patient) {
      return NextResponse.json(
        { error: 'Patient not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(patient);
  } catch (error) {
    console.error('Error fetching patient:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

