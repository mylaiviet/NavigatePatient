'use client';

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, FileText, Phone } from "lucide-react";
import { useEffect, useState } from "react";

interface Patient {
  name: string;
  patientId: string;
  age: number;
  diagnosis: string;
  phone: string;
  insurance: string;
  notes: string[];
}

interface PatientInfoProps {
  patientId?: string;
}

export const PatientInfo = ({ patientId }: PatientInfoProps) => {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [isActiveCall, setIsActiveCall] = useState(false);

  useEffect(() => {
    // For now, use mock data. Later this will fetch from API
    // TODO: Replace with actual API call when patient data endpoint is ready
    const fetchPatient = async () => {
      try {
        if (patientId) {
          // Future: Fetch from /api/patients/[patientId]
          const response = await fetch(`/api/patients/${patientId}`);
          if (response.ok) {
            const data = await response.json();
            setPatient(data);
          } else {
            // Fallback to mock data
            setPatient({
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
            });
          }
        } else {
          // Default mock patient for demo
          setPatient({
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
          });
        }
      } catch (error) {
        console.error('Error fetching patient:', error);
        // Fallback to mock data
        setPatient({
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
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [patientId]);

  if (loading) {
    return (
      <Card className="p-6 bg-gradient-to-br from-card to-card/80 backdrop-blur">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-muted rounded w-3/4"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
        </div>
      </Card>
    );
  }

  if (!patient) {
    return null;
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-card to-card/80 backdrop-blur">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-foreground">{patient.name}</h3>
            <p className="text-sm text-muted-foreground">Patient ID: {patient.patientId}</p>
          </div>
        </div>
        {isActiveCall && (
          <Badge className="bg-success text-success-foreground">Active Call</Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <Calendar className="h-3 w-3" />
            <span>Age</span>
          </div>
          <p className="text-sm font-medium text-foreground">{patient.age} years</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <FileText className="h-3 w-3" />
            <span>Diagnosis</span>
          </div>
          <p className="text-sm font-medium text-foreground">{patient.diagnosis}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <Phone className="h-3 w-3" />
            <span>Contact</span>
          </div>
          <p className="text-sm font-medium text-foreground">{patient.phone}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <FileText className="h-3 w-3" />
            <span>Insurance</span>
          </div>
          <p className="text-sm font-medium text-foreground">{patient.insurance}</p>
        </div>
      </div>

      {patient.notes && patient.notes.length > 0 && (
        <div className="mt-6 pt-4 border-t border-border">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">KEY NOTES</h4>
          <ul className="space-y-1.5 text-sm text-foreground/80">
            {patient.notes.map((note, index) => (
              <li key={index}>• {note}</li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};

