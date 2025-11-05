/**
 * Test script to debug OpenAI project-based key configuration.
 * Shows exactly what values are being used.
 */

require('dotenv').config({ path: '.env.local' });
const { OpenAI } = require('openai');

console.log('🔍 OpenAI Configuration Debug\n');
console.log('=' .repeat(60));

const apiKey = process.env.OPENAI_API_KEY;
const projectId = process.env.OPENAI_PROJECT || process.env.OPENAI_PROJECT_ID;
const orgId = process.env.OPENAI_ORG;

console.log('Environment Variables:');
console.log(`  OPENAI_API_KEY: ${apiKey ? apiKey.substring(0, 10) + '...' + apiKey.substring(apiKey.length - 4) : 'NOT SET'}`);
console.log(`  OPENAI_PROJECT: ${projectId || 'NOT SET'}`);
console.log(`  OPENAI_ORG: ${orgId || 'NOT SET'}`);
console.log('');

if (!apiKey) {
  console.error('❌ OPENAI_API_KEY is not set');
  process.exit(1);
}

const trimmedKey = apiKey.trim();
const trimmedProjectId = projectId?.trim();

console.log('Trimmed Values:');
console.log(`  API Key length: ${trimmedKey.length}`);
console.log(`  API Key starts with: ${trimmedKey.substring(0, 10)}`);
console.log(`  Project ID: ${trimmedProjectId || 'NOT SET'}`);
console.log(`  Project ID length: ${trimmedProjectId?.length || 0}`);
console.log('');

const isProjectKey = trimmedKey.startsWith('sk-proj-') || trimmedKey.startsWith('sk-pro-');
console.log(`Key Type: ${isProjectKey ? 'Project-based' : 'Standard'}`);
console.log('');

// Build config
const openaiConfig = {
  apiKey: trimmedKey,
};

if (trimmedProjectId) {
  openaiConfig.project = trimmedProjectId;
}

if (orgId) {
  openaiConfig.organization = orgId;
}

console.log('OpenAI Client Configuration:');
console.log(`  apiKey: ${openaiConfig.apiKey.substring(0, 10)}...`);
console.log(`  project: ${openaiConfig.project || 'NOT SET'}`);
console.log(`  organization: ${openaiConfig.organization || 'NOT SET'}`);
console.log('');

// Test the API call
console.log('Testing API call...\n');
const openai = new OpenAI(openaiConfig);

openai.models.list()
  .then((models) => {
    console.log('✅ SUCCESS! API key is valid');
    console.log(`   Found ${models.data.length} models`);
    if (trimmedProjectId) {
      console.log(`   Project ID: ${trimmedProjectId}`);
    }
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ API call failed');
    console.error(`   Status: ${error.status || 'Unknown'}`);
    console.error(`   Message: ${error.message}`);
    console.error(`   Type: ${error.type || 'Unknown'}`);
    
    if (error.status === 401) {
      console.error('\n💡 Troubleshooting tips:');
      console.error('   1. Verify the API key is correct and not expired');
      if (isProjectKey) {
        console.error('   2. Ensure the project ID matches the API key');
        console.error('   3. Check that both are from the same project');
        console.error('   4. Try creating a new API key in the OpenAI dashboard');
      }
      console.error('   5. Verify your account has credits/billing set up');
    }
    
    process.exit(1);
  });

