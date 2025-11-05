/**
 * Python Agent Bridge Utilities
 * 
 * Provides helper functions to call Python virtual agents from Node.js.
 * Uses child_process to execute Python scripts and parse responses.
 * 
 * This version is placed in lib/ for better Next.js compatibility.
 * 
 * @module lib/agents-bridge
 */

const { spawn } = require('child_process');
const path = require('path');

/**
 * Call a Python agent method and return the result.
 * 
 * @param {string} agentType - Type of agent ('pre_post_procedure' or 'eye_lens')
 * @param {string} method - Method to call on the agent
 * @param {Object} params - Parameters to pass to the Python script
 * @returns {Promise<Object>} Result from the Python agent
 * @throws {Error} If the Python script fails or returns invalid data
 */
function callPythonAgent(agentType, method, params = {}) {
  return new Promise((resolve, reject) => {
    // Use process.cwd() to get the project root, which works in both server and Next.js API routes
    const projectRoot = process.cwd();
    const scriptPath = path.join(projectRoot, 'virtual_agents', 'call_agent.py');
    const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';
    
    const args = [
      scriptPath,
      agentType,
      method,
      JSON.stringify(params)
    ];

    const pythonProcess = spawn(pythonCommand, args, {
      cwd: projectRoot,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        const error = stderr || `Python script exited with code ${code}`;
        console.error('Python agent error:', error);
        reject(new Error(error));
        return;
      }

      try {
        // Parse JSON response from Python
        const result = JSON.parse(stdout.trim());
        if (result.error) {
          reject(new Error(result.error));
        } else {
          resolve(result.data);
        }
      } catch (parseError) {
        console.error('Failed to parse Python response:', stdout);
        reject(new Error(`Failed to parse Python agent response: ${parseError.message}`));
      }
    });

    pythonProcess.on('error', (error) => {
      console.error('Failed to spawn Python process:', error);
      reject(new Error(`Failed to execute Python agent: ${error.message}`));
    });
  });
}

/**
 * Get available procedures from the procedure scripts.
 * 
 * @returns {Promise<Array<string>>} List of available procedure types
 */
async function getAvailableProcedures() {
  try {
    const result = await callPythonAgent('pre_post_procedure', 'get_available_procedures', {});
    return result || [];
  } catch (error) {
    console.error('Error getting procedures:', error);
    return [];
  }
}

/**
 * Get available phases for a procedure.
 * 
 * @param {string} procedureType - Type of procedure
 * @returns {Promise<Array<string>>} List of available phases
 */
async function getAvailablePhases(procedureType) {
  try {
    const result = await callPythonAgent('pre_post_procedure', 'get_available_phases', {
      procedure_type: procedureType
    });
    return result || [];
  } catch (error) {
    console.error('Error getting phases:', error);
    return [];
  }
}

/**
 * Get available topics from the lens knowledge base.
 * 
 * @returns {Promise<Array<string>>} List of available topics
 */
async function getAvailableTopics() {
  try {
    const result = await callPythonAgent('eye_lens', 'get_available_topics', {});
    return result || [];
  } catch (error) {
    console.error('Error getting topics:', error);
    return [];
  }
}

module.exports = {
  callPythonAgent,
  getAvailableProcedures,
  getAvailablePhases,
  getAvailableTopics
};

