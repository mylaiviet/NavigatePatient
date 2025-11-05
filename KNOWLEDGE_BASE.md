# Knowledge Base

This file documents patterns, best practices, and critical information discovered during development.

---

## Next.js: API Route Path Resolution

**Date Added**: 2025-11-05  
**Agent**: Auto (Cursor AI)

### Description
Next.js API routes run in a different execution context than regular Node.js scripts. The `__dirname` variable in Next.js API routes points to the `.next/server` build directory, not the project root.

### When to Use
Always use `process.cwd()` for path resolution in Next.js API routes, especially when:
- Calling external scripts or executables
- Reading files from the project directory
- Spawning child processes that need to reference project files

### Example
```javascript
// ❌ Wrong - doesn't work in Next.js API routes
const scriptPath = path.join(__dirname, '..', 'scripts', 'my-script.js');

// ✅ Correct - works everywhere
const projectRoot = process.cwd();
const scriptPath = path.join(projectRoot, 'scripts', 'my-script.js');
```

### Best Practice
Place shared modules that need to be imported by Next.js API routes in the `lib/` directory for better compatibility and clearer organization.

### Related
- ISSUE-001 from ISSUES_LOG.md

---

## Cross-Platform: Unicode in Console Output

**Date Added**: 2025-11-05  
**Agent**: Auto (Cursor AI)

### Description
Windows console (PowerShell, CMD) uses cp1252 encoding by default, which doesn't support Unicode emoji characters. Using emojis in Python print statements causes `UnicodeEncodeError` on Windows.

### When to Use
Avoid Unicode emojis in console output when:
- Targeting Windows users
- Building cross-platform CLI tools
- Writing scripts that will be run in various environments

### Example
```python
# ❌ May fail on Windows
print("📞 Calling patient...")

# ✅ Works everywhere
print("[CALL] Calling patient...")

# Alternative: Use text markers
print("CALL: Calling patient...")
```

### Alternatives
- Use text markers or ASCII art
- Use libraries like `colorama` (Python) for cross-platform colored output
- Use `rich` library for advanced terminal formatting
- Detect platform and use appropriate encoding

### Related
- ISSUE-002 from ISSUES_LOG.md

---

## Architecture: Python-Node.js Bridge Pattern

**Date Added**: 2025-11-05  
**Agent**: Auto (Cursor AI)

### Description
When integrating Python scripts with Node.js/Next.js applications, use a command-line bridge pattern. The Python script acts as a CLI tool that accepts JSON parameters and returns JSON responses.

### When to Use
- Integrating existing Python code with Node.js/Next.js
- When you want to keep Python code independent
- When you need to call Python functions from JavaScript

### Example
```javascript
// Node.js side
const { spawn } = require('child_process');

function callPythonAgent(agentType, method, params) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python', [
      'virtual_agents/call_agent.py',
      agentType,
      method,
      JSON.stringify(params)
    ]);

    let stdout = '';
    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code === 0) {
        const result = JSON.parse(stdout.trim());
        resolve(result.data);
      } else {
        reject(new Error('Python script failed'));
      }
    });
  });
}
```

```python
# Python side (call_agent.py)
import sys
import json

agent_type = sys.argv[1]
method = sys.argv[2]
params = json.loads(sys.argv[3])

# Process request
result = process_request(agent_type, method, params)

# Return JSON response
print(json.dumps({"data": result, "success": True}))
```

### Best Practices
1. **Error Handling**: Always check exit codes and parse stderr
2. **JSON Serialization**: Use JSON for all data exchange
3. **Validation**: Validate parameters before processing
4. **Logging**: Log errors for debugging
5. **Testing**: Test bridge functions independently before integration

### Related
- `virtual_agents/call_agent.py`
- `lib/agents-bridge.js`

---

## Testing: Integration Testing Strategy

**Date Added**: 2025-11-05  
**Agent**: Auto (Cursor AI)

### Description
When building systems with multiple layers (Python agents, Node.js bridge, Next.js API, React UI), test each layer independently before testing integration.

### When to Use
- Building multi-language systems
- Integrating external services
- Working with complex data flows

### Testing Pyramid
1. **Unit Tests**: Test individual functions/classes
2. **Integration Tests**: Test Python ↔ Node.js bridge
3. **API Tests**: Test Next.js API endpoints
4. **UI Tests**: Test React components

### Example
```javascript
// 1. Test Python script directly
// python virtual_agents/call_agent.py eye_lens explain '{"topic":"cataract"}'

// 2. Test Node.js bridge
const { callPythonAgent } = require('./lib/agents-bridge');
const result = await callPythonAgent('eye_lens', 'explain', { topic: 'cataract' });

// 3. Test API endpoint
const response = await fetch('/api/agents', {
  method: 'POST',
  body: JSON.stringify({
    agentType: 'eye_lens',
    method: 'explain',
    params: { topic: 'cataract' }
  })
});

// 4. Test UI component
// Render component and verify it calls API correctly
```

### Best Practices
- Create simple test scripts for each integration point
- Test error cases as well as success cases
- Test on target platform (Windows, Linux, etc.)
- Use consistent test data

### Related
- Session testing approach used in this implementation

---

## Component Design: Modular UI Components

**Date Added**: 2025-11-05  
**Agent**: Auto (Cursor AI)

### Description
When building complex UIs with multiple modes or features, create small, reusable components that can be composed together.

### When to Use
- Building UIs with multiple views/modes
- When you need to reuse components across pages
- When building complex forms or interfaces

### Example
```tsx
// Main page composes smaller components
<AgentSelector 
  selectedAgent={selectedAgent}
  onAgentChange={setSelectedAgent}
/>

{selectedAgent === 'pre_post_procedure' && (
  <ProcedureConfig
    procedureType={procedureType}
    phase={phase}
    onProcedureChange={setProcedureType}
    onPhaseChange={setPhase}
  />
)}

{activeTab === 'test' ? (
  <TestSimulator agentType={selectedAgent} />
) : (
  <ChatInterface agentType={selectedAgent} />
)}
```

### Benefits
- **Reusability**: Components can be used in multiple places
- **Maintainability**: Changes isolated to specific components
- **Testability**: Each component can be tested independently
- **Clarity**: Clear separation of concerns

### Best Practices
- Keep components focused on a single responsibility
- Use props for configuration, not internal state
- Make components controlled (parent manages state)
- Document props with TypeScript interfaces

### Related
- `components/agents/` directory structure

---

