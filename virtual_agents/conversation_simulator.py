"""
Conversation Simulator

Simulates realistic conversations between patients and virtual agents.
Includes scenarios for easy, moderate, difficult, and elderly patients with caregivers.

@module virtual_agents.conversation_simulator
"""

from typing import Dict, List
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from virtual_agents.pre_post_procedure_agent import PrePostProcedureAgent
from virtual_agents.eye_lens_agent import EyeLensAgent


def simulate_interaction():
    """
    Simulate multiple patient-agent interactions with varying complexity levels.
    
    Scenarios include:
    - Easy: Standard patient, straightforward communication
    - Moderate: Patient with questions
    - Difficult: Anxious or confused patient
    - Elderly with caregiver: Patient requiring family support
    
    @returns {None}
    """
    # Define patient scenarios
    patients: List[Dict] = [
        # Easy scenario - Standard patient
        {
            "name": "John",
            "age": 65,
            "procedure": "cataract",
            "phase": "pre",
            "scenario": "easy"
        },
        # Moderate scenario - Patient with questions
        {
            "name": "Maria",
            "age": 72,
            "procedure": "lens_implant",
            "phase": "post",
            "scenario": "moderate",
            "questions": ["What should I expect during recovery?", "When can I drive?"]
        },
        # Difficult scenario - Anxious patient
        {
            "name": "Sam",
            "age": 45,
            "procedure": "lasik",
            "phase": "pre",
            "scenario": "difficult",
            "concerns": ["I'm worried about the procedure", "What if something goes wrong?"]
        },
        # Elderly with caregiver scenario
        {
            "name": "Ellen",
            "age": 82,
            "procedure": "cataract",
            "phase": "pre",
            "scenario": "elderly_caregiver",
            "caregiver": "Daughter",
            "caregiver_name": "Sarah"
        }
    ]
    
    # Initialize agents
    lens_agent = EyeLensAgent()
    
    print("=" * 80)
    print("VIRTUAL AGENT CONVERSATION SIMULATOR")
    print("=" * 80)
    print()
    
    # Simulate each patient interaction
    for patient in patients:
        scenario = patient.get("scenario", "easy")
        procedure = patient["procedure"]
        phase = patient["phase"]
        
        print("-" * 80)
        print(f"[CALL] Simulated Call: {patient['name']} (Age {patient['age']})")
        print(f"   Procedure: {procedure.upper()} | Phase: {phase.upper()} | Scenario: {scenario.upper()}")
        print("-" * 80)
        print()
        
        # Initialize procedure agent
        try:
            agent = PrePostProcedureAgent(procedure)
        except Exception as e:
            print(f"[ERROR] Error initializing agent: {e}")
            continue
        
        # Agent makes initial call
        try:
            call_message = agent.call_patient(phase, patient)
            print(call_message)
            print()
        except Exception as e:
            print(f"[ERROR] Error making call: {e}")
            continue
        
        # Simulate patient responses based on scenario
        if scenario == "easy":
            print("[PATIENT] Thank you, I understand. I'll make sure to follow the instructions.")
            print()
        
        elif scenario == "moderate":
            print("[PATIENT] Thank you. I have a few questions...")
            print()
            
            # Patient asks questions
            questions = patient.get("questions", [])
            for question in questions:
                print(f"[PATIENT] {question}")
                
                # Lens agent provides information
                if "recovery" in question.lower():
                    response = lens_agent.explain("recovery")
                    print(f"[LENS AGENT] {response}")
                elif "drive" in question.lower():
                    print("[LENS AGENT] You should wait until your doctor clears you to drive, typically after your first follow-up appointment when vision is stable.")
                else:
                    response = lens_agent.explain(procedure)
                    print(f"[LENS AGENT] {response}")
                print()
        
        elif scenario == "difficult":
            print("[PATIENT] I'm feeling a bit anxious about this...")
            print()
            
            # Address concerns
            concerns = patient.get("concerns", [])
            for concern in concerns:
                print(f"[PATIENT] {concern}")
                
                if "worried" in concern.lower() or "anxious" in concern.lower():
                    print("[LENS AGENT] It's completely normal to feel anxious. This is a very common and safe procedure. Your doctor has extensive experience, and we're here to support you every step of the way.")
                elif "goes wrong" in concern.lower():
                    print("[LENS AGENT] While all surgeries have some risks, the complication rate is very low. Your doctor will discuss all risks and benefits with you. Most patients have excellent outcomes.")
                print()
            
            # Provide reassurance
            print("[VIRTUAL NURSE] I understand your concerns. Would you like me to connect you with a nurse to discuss this further?")
            print()
        
        elif scenario == "elderly_caregiver":
            caregiver_name = patient.get("caregiver_name", "family member")
            print(f"[PATIENT] Hello? Oh, let me get my {patient.get('caregiver', 'daughter')}...")
            print()
            print(f"[CAREGIVER] Hello, this is {caregiver_name}, {patient['name']}'s daughter. I'm helping with the appointment.")
            print()
            print(f"[VIRTUAL NURSE] Thank you, {caregiver_name}. I'm calling about {patient['name']}'s upcoming procedure.")
            print()
            
            # Repeat key information for caregiver
            print(f"[VIRTUAL NURSE] Just to confirm - {patient['name']} needs to stop blood thinners 7 days before surgery and will need a driver on the day of the procedure.")
            print()
            print(f"[CAREGIVER] Yes, I'll make sure we have everything arranged. Can you explain what the procedure involves?")
            print()
            
            # Lens agent explains procedure
            explanation = lens_agent.explain(procedure)
            print(f"[LENS AGENT] {explanation}")
            print()
            print(f"[CAREGIVER] Thank you, that's very helpful. We'll be ready.")
            print()
        
        # If pre-procedure, patient might ask about the procedure
        if phase == "pre":
            print("[PATIENT] What is this lens procedure about?")
            explanation = lens_agent.explain(procedure)
            print(f"[LENS AGENT] {explanation}")
            print()
        
        print()
        print()
    
    print("=" * 80)
    print("SIMULATION COMPLETE")
    print("=" * 80)


def simulate_single_conversation(patient_profile: Dict, scenario_type: str = "easy"):
    """
    Simulate a single conversation with a specific patient profile.
    
    @param {Dict} patient_profile - Patient information dictionary
    @param {str} scenario_type - Type of scenario ("easy", "moderate", "difficult", "elderly_caregiver")
    @returns {None}
    """
    patient_profile["scenario"] = scenario_type
    patients = [patient_profile]
    
    lens_agent = EyeLensAgent()
    procedure = patient_profile["procedure"]
    phase = patient_profile["phase"]
    
    print(f"\n[CALL] Simulated Call: {patient_profile.get('name', 'Patient')}")
    print(f"   Procedure: {procedure.upper()} | Phase: {phase.upper()}\n")
    
    agent = PrePostProcedureAgent(procedure)
    print(agent.call_patient(phase, patient_profile))
    print()


if __name__ == "__main__":
    simulate_interaction()

