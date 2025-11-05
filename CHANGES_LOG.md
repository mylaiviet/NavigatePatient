# Changes Log

This file documents every code change made during development.

---

## [2025-11-05 12:52 CST] - Auto (Cursor AI)

### Feature: Virtual Agents UI System

**Module**: virtual_agents, api/agents, components/agents  
**Branch**: main  
**Status**: Completed

**Files Changed**:
- `virtual_agents/pre_post_procedure_agent.py` - Created Pre/Post Procedure Agent class
- `virtual_agents/eye_lens_agent.py` - Created Eye Lens Education Agent class
- `virtual_agents/conversation_simulator.py` - Created conversation simulator with multiple scenarios
- `virtual_agents/call_agent.py` - Created command-line interface for Python agents
- `virtual_agents/__init__.py` - Package initialization
- `virtual_agents/data/procedure_scripts.json` - Procedure-specific call scripts
- `virtual_agents/data/lens_info.json` - Eye lens knowledge base
- `virtual_agents/README.md` - Documentation for virtual agents
- `app/api/agents/route.ts` - Main agent API endpoint
- `app/api/agents/procedures/route.ts` - Procedures list endpoint
- `app/api/agents/topics/route.ts` - Topics list endpoint
- `lib/agents-bridge.js` - Node.js ↔ Python bridge module
- `server/agents-bridge.js` - Original bridge module (kept for compatibility)
- `components/agents/AgentSelector.tsx` - Agent selection dropdown component
- `components/agents/ProcedureConfig.tsx` - Procedure configuration form
- `components/agents/TestSimulator.tsx` - Test/Listen mode component
- `components/agents/ChatInterface.tsx` - Interactive chat component
- `app/agents/page.tsx` - Main virtual agents UI page
- `app/page.tsx` - Added navigation link to agents page

**Rationale**: User requested a UI to test and listen to virtual agents, and to chat with them. The system needed to be modular and ready for future voice API integration.

**Impact**: 
- Enables users to interact with virtual agents through a web UI
- Provides testing/listening capabilities for agent responses
- Supports interactive chat with both agent types
- Modular architecture allows easy extension

**Breaking Changes**: No

**Tests**: 
- Python bridge tested with Node.js script ✅
- All API endpoints tested and verified ✅
- UI components tested, no linting errors ✅

**Review**: Ready for use

---

## [2025-11-05 12:30 CST] - Auto (Cursor AI)

### Bug: Fixed Path Resolution in Next.js API Routes

**Module**: api/agents, lib  
**Branch**: main  
**Status**: Completed

**Files Changed**:
- `server/agents-bridge.js` - Changed path resolution from `__dirname` to `process.cwd()`
- `lib/agents-bridge.js` - Created new bridge module in lib/ for Next.js compatibility
- `app/api/agents/route.ts` - Updated import path
- `app/api/agents/procedures/route.ts` - Updated import path
- `app/api/agents/topics/route.ts` - Updated import path

**Rationale**: Next.js API routes run in a different context where `__dirname` points to `.next/server`, not project root. This caused Python script paths to be incorrect.

**Impact**: API endpoints now correctly call Python agents and return data.

**Breaking Changes**: No (bridge module still exists in server/ for backward compatibility)

**Tests**: All API endpoints verified working ✅

**Review**: Fixed and tested

---

## [2025-11-05 01:45 CST] - Auto (Cursor AI)

### Bug: Fixed Unicode Encoding in Windows Console

**Module**: virtual_agents  
**Branch**: main  
**Status**: Completed

**Files Changed**:
- `virtual_agents/conversation_simulator.py` - Replaced emoji characters with text markers
- `virtual_agents/pre_post_procedure_agent.py` - Replaced emoji in output format

**Rationale**: Windows console (PowerShell) uses cp1252 encoding which doesn't support Unicode emojis, causing encoding errors.

**Impact**: Conversation simulator now works on Windows without encoding errors.

**Breaking Changes**: No (only console output format changed)

**Tests**: Tested on Windows PowerShell ✅

**Review**: Fixed

---

## [2025-11-05 01:30 CST] - Auto (Cursor AI)

### Bug: Fixed Python Call Script Logic

**Module**: virtual_agents  
**Branch**: main  
**Status**: Completed

**Files Changed**:
- `virtual_agents/call_agent.py` - Refactored conditional logic for agent initialization

**Rationale**: Incorrect nested if/else statements prevented proper handling of methods that don't require agent initialization.

**Impact**: All agent methods now work correctly through the command-line interface.

**Breaking Changes**: No

**Tests**: All methods tested and verified ✅

**Review**: Fixed

---

