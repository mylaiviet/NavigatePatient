# Virtual Agent Simulation

## Overview

This project simulates two healthcare AI agents for patient communication and education:

- **Pre/Post Procedure Agent**: Calls patients 7 days before and 1-2 days after medical procedures
- **Eye Lens Education Agent**: Explains lens options and procedures to patients

The system is designed with modularity in mind, ready for future integration with voice APIs (Deepgram STT, ElevenLabs TTS, Twilio Voice).

## Features

- ✅ Procedure-specific call scripts (pre and post procedure)
- ✅ Comprehensive eye lens knowledge base
- ✅ Multiple conversation scenarios (easy, moderate, difficult, elderly with caregiver)
- ✅ Modular architecture for easy voice API integration
- ✅ Type-safe Python implementation with comprehensive error handling

## Project Structure

```
virtual_agents/
├── __init__.py                    # Package initialization
├── pre_post_procedure_agent.py    # Pre/post procedure calling agent
├── eye_lens_agent.py              # Eye lens education agent
├── conversation_simulator.py      # Conversation simulation engine
├── data/
│   ├── procedure_scripts.json    # Procedure-specific call scripts
│   └── lens_info.json            # Eye lens knowledge base
└── README.md                      # This file
```

## Installation

No external dependencies required - uses only Python standard library.

```bash
# Ensure you're in the project root
cd NavigatePatient

# Python 3.7+ required
python --version
```

## Usage

### Run the Conversation Simulator

```bash
python virtual_agents/conversation_simulator.py
```

This will simulate multiple patient-agent interactions with different scenarios:
- **Easy**: Standard patient, straightforward communication
- **Moderate**: Patient with questions about the procedure
- **Difficult**: Anxious or concerned patient
- **Elderly with Caregiver**: Patient requiring family support

### Use Agents Programmatically

```python
from virtual_agents.pre_post_procedure_agent import PrePostProcedureAgent
from virtual_agents.eye_lens_agent import EyeLensAgent

# Initialize agents
procedure_agent = PrePostProcedureAgent("cataract")
lens_agent = EyeLensAgent()

# Make a pre-procedure call
patient = {"name": "John", "age": 65}
call_message = procedure_agent.call_patient("pre", patient)
print(call_message)

# Answer patient questions
explanation = lens_agent.explain("multifocal")
print(explanation)
```

## Available Procedures

- **cataract**: Cataract surgery
- **lens_implant**: Lens implant procedures
- **lasik**: LASIK eye surgery

## Available Topics

The Eye Lens Agent can explain:
- `cataract` - Cataract lens procedures
- `lens_implant` - Lens implant options
- `lasik` - LASIK procedures
- `monofocal` - Monofocal lens options
- `multifocal` - Multifocal lens options
- `toric` - Toric lens options
- `recovery` - Recovery information
- `risks` - Procedure risks

## Conversation Scenarios

### Easy Scenario
Standard patient who understands instructions and follows them without issues.

### Moderate Scenario
Patient who has questions about the procedure, recovery, or logistics. The agent provides detailed explanations.

### Difficult Scenario
Anxious or concerned patient who needs reassurance and additional support. The agent addresses concerns empathetically.

### Elderly with Caregiver Scenario
Elderly patient with a family member or caregiver present. Communication includes both parties and ensures understanding.

## Future Voice API Integration

The code is structured to easily integrate with voice APIs:

### Planned Integrations

1. **Deepgram STT (Speech-to-Text)**
   - Convert patient speech to text
   - Real-time transcription during calls

2. **ElevenLabs TTS (Text-to-Speech)**
   - Convert agent responses to natural speech
   - Multiple voice options for different scenarios

3. **Twilio Voice**
   - Make actual phone calls to patients
   - Handle call routing and management

### Integration Points

- `PrePostProcedureAgent.call_patient()` - Returns text ready for TTS
- `EyeLensAgent.explain()` - Returns text ready for TTS
- `conversation_simulator.py` - Can be adapted to handle real-time voice interactions

## HIPAA Compliance Considerations

⚠️ **Important**: This is a simulation system. For production use:

1. **Never log PHI**: Ensure no Protected Health Information is logged
2. **Encryption**: All data must be encrypted in transit and at rest
3. **Authorization**: Implement proper access controls
4. **Audit Logging**: Log all patient interactions (without PHI)
5. **Consent**: Obtain patient consent for automated calls
6. **Secure Storage**: Store patient data securely with proper access controls

## Extending the System

### Adding New Procedures

1. Edit `data/procedure_scripts.json`:
```json
{
  "new_procedure": {
    "pre": "Hello {name}, this is your pre-procedure call...",
    "post": "Hi {name}, this is your post-procedure follow-up..."
  }
}
```

### Adding New Topics

1. Edit `data/lens_info.json`:
```json
{
  "new_topic": "Explanation of the new topic..."
}
```

### Adding New Scenarios

Edit `conversation_simulator.py` to add new patient interaction patterns in the `simulate_interaction()` function.

## Testing

Run individual agent tests:

```bash
# Test pre/post procedure agent
python virtual_agents/pre_post_procedure_agent.py

# Test eye lens agent
python virtual_agents/eye_lens_agent.py
```

## Error Handling

The agents include comprehensive error handling:
- Missing files are caught with clear error messages
- Invalid procedure types or phases are validated
- Missing patient profile fields are identified
- Graceful fallbacks for unknown topics

## License

Part of the Navigate Patient Preparation & Eye Lens Education project.

## Support

For questions or issues, refer to the main project documentation or contact the development team.

