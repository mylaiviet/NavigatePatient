'use client';

import { useState, useEffect } from 'react';

interface ProcedureConfigProps {
  procedureType: string;
  phase: string;
  onProcedureChange: (procedure: string) => void;
  onPhaseChange: (phase: string) => void;
}

/**
 * Procedure Configuration Component
 * 
 * Form for selecting procedure type and phase (pre/post).
 */
export default function ProcedureConfig({
  procedureType,
  phase,
  onProcedureChange,
  onPhaseChange
}: ProcedureConfigProps) {
  const [procedures, setProcedures] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch available procedures
    fetch('/api/agents/procedures')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setProcedures(data.data);
          if (data.data.length > 0 && !procedureType) {
            onProcedureChange(data.data[0]);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching procedures:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">Loading procedures...</p>
      </div>
    );
  }

  return (
    <div className="mb-6 space-y-4">
      <div>
        <label htmlFor="procedure-select" className="block text-sm font-medium text-gray-700 mb-2">
          Procedure Type
        </label>
        <select
          id="procedure-select"
          value={procedureType}
          onChange={(e) => onProcedureChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {procedures.map((proc) => (
            <option key={proc} value={proc}>
              {proc.charAt(0).toUpperCase() + proc.slice(1).replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="phase-select" className="block text-sm font-medium text-gray-700 mb-2">
          Phase
        </label>
        <select
          id="phase-select"
          value={phase}
          onChange={(e) => onPhaseChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="pre">Pre-Procedure (7 days before)</option>
          <option value="post">Post-Procedure (1-2 days after)</option>
        </select>
      </div>
    </div>
  );
}

