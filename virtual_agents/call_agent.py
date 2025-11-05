"""
Python Agent Call Script

Command-line interface for calling Python agents from Node.js.
This script allows the Node.js server to interact with Python agents.

Usage:
    python call_agent.py <agent_type> <method> <json_params>

@module virtual_agents.call_agent
"""

import sys
import json
import os
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from virtual_agents.pre_post_procedure_agent import PrePostProcedureAgent
from virtual_agents.eye_lens_agent import EyeLensAgent


def main():
    """Main entry point for agent calls."""
    if len(sys.argv) < 4:
        print(json.dumps({
            "error": "Usage: python call_agent.py <agent_type> <method> <json_params>"
        }))
        sys.exit(1)
    
    agent_type = sys.argv[1]
    method = sys.argv[2]
    params_json = sys.argv[3]
    
    try:
        params = json.loads(params_json)
    except json.JSONDecodeError as e:
        print(json.dumps({
            "error": f"Invalid JSON parameters: {e}"
        }))
        sys.exit(1)
    
    try:
        result = None
        
        if agent_type == "pre_post_procedure":
            # Handle methods that don't require agent initialization
            if method == "get_available_procedures" and "procedure_type" not in params:
                # For getting available procedures, load scripts directly
                scripts_path = Path(__file__).parent / "data" / "procedure_scripts.json"
                with open(scripts_path, 'r', encoding='utf-8') as f:
                    scripts = json.load(f)
                result = list(scripts.keys())
            elif method == "get_available_phases" and "procedure_type" in params:
                # For getting phases, load scripts directly
                scripts_path = Path(__file__).parent / "data" / "procedure_scripts.json"
                with open(scripts_path, 'r', encoding='utf-8') as f:
                    scripts = json.load(f)
                procedure_type = params.get("procedure_type", "")
                if procedure_type in scripts:
                    result = list(scripts[procedure_type].keys())
                else:
                    result = []
            else:
                # Methods that require agent initialization
                if "procedure_type" not in params:
                    raise ValueError("procedure_type is required for this method")
                
                agent = PrePostProcedureAgent(params["procedure_type"])
                
                if method == "call_patient":
                    phase = params.get("phase")
                    patient_profile = params.get("patient_profile", {})
                    result = agent.call_patient(phase, patient_profile)
                elif method == "get_available_procedures":
                    result = agent.get_available_procedures()
                elif method == "get_available_phases":
                    procedure_type = params.get("procedure_type")
                    result = agent.get_available_phases(procedure_type)
                else:
                    raise ValueError(f"Unknown method: {method}")
        
        elif agent_type == "eye_lens":
            agent = EyeLensAgent()
            
            if method == "explain":
                topic = params.get("topic", "")
                result = agent.explain(topic)
            elif method == "get_available_topics":
                result = agent.get_available_topics()
            elif method == "search_topics":
                query = params.get("query", "")
                result = agent.search_topics(query)
            else:
                raise ValueError(f"Unknown method: {method}")
        
        else:
            raise ValueError(f"Unknown agent type: {agent_type}")
        
        # Return result as JSON
        print(json.dumps({
            "data": result,
            "success": True
        }))
        
    except Exception as e:
        print(json.dumps({
            "error": str(e),
            "success": False
        }))
        sys.exit(1)


if __name__ == "__main__":
    main()

