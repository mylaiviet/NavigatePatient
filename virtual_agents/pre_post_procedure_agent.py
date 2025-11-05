"""
Pre/Post Procedure Virtual Agent

This agent handles patient calls before and after medical procedures.
Designed to be modular and ready for voice API integration (Deepgram STT, ElevenLabs TTS, Twilio Voice).

@module virtual_agents.pre_post_procedure_agent
"""

import json
import os
from pathlib import Path
from typing import Dict, Optional


class PrePostProcedureAgent:
    """
    Virtual agent that calls patients 7 days before and 1-2 days after medical procedures.
    
    This agent uses procedure-specific scripts to communicate with patients,
    ensuring consistent messaging and proper preparation/follow-up care.
    
    @class PrePostProcedureAgent
    """
    
    def __init__(self, procedure_type: str, scripts_path: Optional[str] = None):
        """
        Initialize the Pre/Post Procedure Agent.
        
        @param {str} procedure_type - Type of procedure (e.g., "cataract", "lasik", "lens_implant")
        @param {Optional[str]} scripts_path - Optional path to procedure scripts JSON file
        @throws {FileNotFoundError} If scripts file cannot be found
        @throws {KeyError} If procedure_type is not found in scripts
        """
        self.procedure_type = procedure_type.lower()
        
        # Determine scripts file path
        if scripts_path is None:
            # Default to data folder relative to this file
            current_dir = Path(__file__).parent
            scripts_path = current_dir / "data" / "procedure_scripts.json"
        
        # Load procedure scripts
        if not os.path.exists(scripts_path):
            raise FileNotFoundError(f"Procedure scripts file not found: {scripts_path}")
        
        with open(scripts_path, 'r', encoding='utf-8') as f:
            self.scripts = json.load(f)
        
        # Validate procedure type exists
        if self.procedure_type not in self.scripts:
            available = ", ".join(self.scripts.keys())
            raise KeyError(
                f"Procedure type '{procedure_type}' not found. Available: {available}"
            )
    
    def call_patient(self, phase: str, patient_profile: Dict[str, any]) -> str:
        """
        Generate a call script for a patient based on procedure phase.
        
        @param {str} phase - Call phase: "pre" (7 days before) or "post" (1-2 days after)
        @param {Dict[str, any]} patient_profile - Patient information including at least "name"
        @returns {str} Formatted call script message
        @throws {KeyError} If phase is not found for this procedure type
        """
        phase = phase.lower()
        
        if phase not in self.scripts[self.procedure_type]:
            raise KeyError(
                f"Phase '{phase}' not found for procedure '{self.procedure_type}'. "
                f"Available phases: {list(self.scripts[self.procedure_type].keys())}"
            )
        
        script_template = self.scripts[self.procedure_type][phase]
        
        # Format script with patient profile data
        try:
            formatted_script = script_template.format(**patient_profile)
        except KeyError as e:
            raise KeyError(
                f"Missing required patient profile field: {e}. "
                f"Required fields: {set(script_template.split('{'))}"
            )
        
        return f"[VIRTUAL NURSE] {formatted_script}"
    
    def get_available_procedures(self) -> list:
        """
        Get list of available procedure types.
        
        @returns {list} List of procedure type names
        """
        return list(self.scripts.keys())
    
    def get_available_phases(self, procedure_type: Optional[str] = None) -> list:
        """
        Get list of available phases for a procedure.
        
        @param {Optional[str]} procedure_type - Procedure type (defaults to instance procedure_type)
        @returns {list} List of phase names (e.g., ["pre", "post"])
        """
        proc = (procedure_type or self.procedure_type).lower()
        if proc not in self.scripts:
            return []
        return list(self.scripts[proc].keys())


if __name__ == "__main__":
    # Example usage
    agent = PrePostProcedureAgent("cataract")
    patient = {"name": "John", "age": 65}
    print(agent.call_patient("pre", patient))
    print(agent.call_patient("post", patient))

