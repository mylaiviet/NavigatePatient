# Issues Log

This file documents every issue encountered during development and how it was solved.

---

## ISSUE-001: Path Resolution in Next.js API Routes

**Date**: 2025-11-05 12:30 CST  
**Agent**: Auto (Cursor AI)  
**Module**: api/agents  
**Severity**: High

### Problem
API routes (`/api/agents/procedures`, `/api/agents/topics`) were returning empty arrays even though the Python bridge functions worked correctly when tested directly.

### Error Message
```
No error thrown, but API returned: {"success":true,"data":[]}
```

### Root Cause
Next.js API routes run in a different context than regular Node.js scripts. The `__dirname` variable in `server/agents-bridge.js` was pointing to the `.next/server` build directory instead of the project root. This caused the Python script path to be incorrect.

### Solution
1. Changed path resolution to use `process.cwd()` instead of `__dirname`
2. Created a copy of the bridge module in `lib/agents-bridge.js` for better Next.js compatibility
3. Updated all API routes to import from `lib/agents-bridge.js`

### Code Changes
```javascript
// Before (didn't work in Next.js)
const scriptPath = path.join(__dirname, '..', 'virtual_agents', 'call_agent.py');

// After (works everywhere)
const projectRoot = process.cwd();
const scriptPath = path.join(projectRoot, 'virtual_agents', 'call_agent.py');
```

### Prevention Strategy
- Always use `process.cwd()` for path resolution in Next.js API routes
- Place shared modules in `lib/` directory for better Next.js compatibility
- Test API routes in addition to direct function calls

### Related Files
- `server/agents-bridge.js`
- `lib/agents-bridge.js`
- `app/api/agents/route.ts`
- `app/api/agents/procedures/route.ts`
- `app/api/agents/topics/route.ts`

---

## ISSUE-002: Unicode Encoding Error in Windows Console

**Date**: 2025-11-05 01:45 CST  
**Agent**: Auto (Cursor AI)  
**Module**: virtual_agents  
**Severity**: Medium

### Problem
Running the conversation simulator on Windows PowerShell caused a UnicodeEncodeError when trying to print emoji characters.

### Error Message
```
UnicodeEncodeError: 'charmap' codec can't encode character '\U0001f4de' in position 0: character maps to <undefined>
```

### Root Cause
Windows console (PowerShell) uses cp1252 encoding by default, which doesn't support Unicode emoji characters. The Python script was using emojis (📞, 💬, 🤖, etc.) in print statements.

### Solution
Replaced all emoji characters with text markers:
- 📞 → `[CALL]`
- 💬 → `[PATIENT]` or `[CAREGIVER]`
- 🤖 → `[LENS AGENT]` or `[AGENT]`
- 👩‍⚕️ → `[VIRTUAL NURSE]`
- ❌ → `[ERROR]`

### Prevention Strategy
- Avoid Unicode emojis in console output for cross-platform compatibility
- Use text markers or ASCII art instead
- Test console output on target platform (Windows in this case)
- Consider using a library like `colorama` or `rich` for cross-platform colored output

### Related Files
- `virtual_agents/conversation_simulator.py`
- `virtual_agents/pre_post_procedure_agent.py`

---

## ISSUE-003: Python Call Script Logic Error

**Date**: 2025-11-05 01:30 CST  
**Agent**: Auto (Cursor AI)  
**Module**: virtual_agents  
**Severity**: Medium

### Problem
The `call_agent.py` script had incorrect conditional logic that prevented proper agent initialization for certain method calls.

### Error Message
```
ValueError: procedure_type is required for this method
```

### Root Cause
The nested if/else statements were incorrectly structured. Methods that didn't require agent initialization (like `get_available_procedures`) were being handled in the wrong branch.

### Solution
Refactored the logic to:
1. First check for methods that don't require agent initialization
2. Then handle methods that do require initialization
3. Added proper parameter validation

### Code Changes
```python
# Before (incorrect logic)
if "procedure_type" in params:
    agent = PrePostProcedureAgent(params["procedure_type"])
else:
    # Handle methods that don't need agent
    ...

# After (correct logic)
if method == "get_available_procedures" and "procedure_type" not in params:
    # Handle directly
    ...
elif method == "get_available_phases" and "procedure_type" in params:
    # Handle directly
    ...
else:
    # Methods that require agent initialization
    if "procedure_type" not in params:
        raise ValueError("procedure_type is required")
    agent = PrePostProcedureAgent(params["procedure_type"])
    ...
```

### Prevention Strategy
- Test all method combinations during development
- Use clear, separate conditionals instead of nested if/else
- Add parameter validation with clear error messages
- Write unit tests for edge cases

### Related Files
- `virtual_agents/call_agent.py`

---

