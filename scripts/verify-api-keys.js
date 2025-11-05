/**
 * Verification script for API keys.
 * Tests OpenAI and Deepgram API keys to ensure they are valid.
 */

require('dotenv').config({ path: '.env.local' });
const { OpenAI } = require('openai');
const https = require('https');

/**
 * Test OpenAI API key by making a simple API call.
 *
 * @returns {Promise<boolean>} True if key is valid, false otherwise.
 */
async function testOpenAIKey() {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ OPENAI_API_KEY is not set in .env.local');
    return false;
  }

  const trimmedKey = apiKey.trim();
  
  // Validate project-based API keys require project ID
  const isProjectKey = trimmedKey.startsWith('sk-proj-') || trimmedKey.startsWith('sk-pro-');
  const projectId = (process.env.OPENAI_PROJECT || process.env.OPENAI_PROJECT_ID)?.trim();
  
  if (isProjectKey && !projectId) {
    console.error('❌ OPENAI_API_KEY appears to be a project-based key (starts with sk-proj- or sk-pro-)');
    console.error('   Project-based keys REQUIRE a matching project ID.');
    console.error('');
    console.error('   Please add OPENAI_PROJECT=your_project_id to your .env.local file.');
    console.error('   You can find your project ID in the OpenAI dashboard:');
    console.error('   https://platform.openai.com/api-keys');
    console.error('');
    console.error('   Example .env.local:');
    console.error('   OPENAI_API_KEY=sk-proj-...');
    console.error('   OPENAI_PROJECT=proj_abc123xyz');
    return false;
  }

  // Mask the key for display (show first 7 chars only)
  const maskedKey = trimmedKey.substring(0, 7) + '...' + trimmedKey.substring(trimmedKey.length - 4);
  console.log(`\n🔍 Testing OpenAI API key: ${maskedKey}`);
  
  if (isProjectKey) {
    console.log(`   Key type: Project-based (project ID: ${projectId ? '✓ Set' : '❌ Missing'})`);
  }

  try {
    const openaiConfig = {
      apiKey: trimmedKey,
    };
    
    if (projectId) {
      openaiConfig.project = projectId;
    }
    
    if (process.env.OPENAI_ORG) {
      openaiConfig.organization = process.env.OPENAI_ORG;
    }
    
    const openai = new OpenAI(openaiConfig);
    
    // Test with a simple models list call (lightweight)
    const models = await openai.models.list();
    
    console.log('✓ OpenAI API key is VALID');
    console.log(`  Available models: ${models.data.length} models found`);
    if (isProjectKey) {
      console.log(`  Project ID: ${projectId}`);
    }
    return true;
  } catch (error) {
    if (error.status === 401) {
      console.error('❌ OpenAI API key is INVALID (401 Unauthorized)');
      if (isProjectKey) {
        console.error('   Possible causes:');
        console.error('   1. The API key is incorrect or expired');
        console.error('   2. The project ID does not match the API key');
        console.error('   3. The project ID format is incorrect');
        console.error('');
        console.error('   Verify your project ID matches the key in:');
        console.error('   https://platform.openai.com/api-keys');
      } else {
        console.error('   Please check your API key and ensure it has not expired.');
      }
    } else if (error.status === 429) {
      console.error('⚠️  OpenAI API rate limit exceeded (429)');
      console.error('   The key appears valid but rate limits are active.');
    } else {
      console.error(`❌ OpenAI API error: ${error.message}`);
      console.error(`   Status: ${error.status || 'Unknown'}`);
      if (isProjectKey && !error.message.includes('project')) {
        console.error('   Note: If using a project key, ensure OPENAI_PROJECT is set correctly.');
      }
    }
    return false;
  }
}

/**
 * Test Deepgram API key by making a simple TTS API call.
 *
 * @returns {Promise<boolean>} True if key is valid, false otherwise.
 */
async function testDeepgramKey() {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  
  if (!apiKey) {
    console.error('❌ DEEPGRAM_API_KEY is not set in .env.local');
    return false;
  }

  // Mask the key for display
  const maskedKey = apiKey.substring(0, 7) + '...' + apiKey.substring(apiKey.length - 4);
  console.log(`\n🔍 Testing Deepgram API key: ${maskedKey}`);

  try {
    // First, try a simple HTTP request to verify the key
    // Deepgram API endpoint for checking account balance/info
    const verifyKey = () => {
      return new Promise((resolve, reject) => {
        const options = {
          hostname: 'api.deepgram.com',
          path: '/v1/projects',
          method: 'GET',
          headers: {
            'Authorization': `Token ${apiKey}`,
            'Content-Type': 'application/json',
          },
        };

        const req = https.request(options, (res) => {
          let data = '';
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            if (res.statusCode === 200 || res.statusCode === 201) {
              try {
                const jsonData = JSON.parse(data);
                resolve({ valid: true, data: jsonData });
              } catch (e) {
                resolve({ valid: true, data: data });
              }
            } else if (res.statusCode === 401 || res.statusCode === 403) {
              reject({ status: res.statusCode, message: 'Unauthorized - Invalid API key' });
            } else {
              reject({ status: res.statusCode, message: `HTTP ${res.statusCode}: ${data}` });
            }
          });
        });

        req.on('error', (error) => {
          reject({ status: 'Unknown', message: error.message });
        });

        req.end();
      });
    };

    const result = await verifyKey();
    
    if (result.valid) {
      console.log('✓ Deepgram API key is VALID');
      const projects = result.data?.projects || [];
      console.log(`  Projects found: ${projects.length}`);
      return true;
    }
    
    return false;
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      console.error('❌ Deepgram API key is INVALID (401/403 Unauthorized)');
      console.error('   Please check your API key and ensure it has not expired.');
    } else if (error.status === 429) {
      console.error('⚠️  Deepgram API rate limit exceeded (429)');
      console.error('   The key appears valid but rate limits are active.');
    } else {
      console.error(`❌ Deepgram API error: ${error.message}`);
      console.error(`   Status: ${error.status || 'Unknown'}`);
      if (error.stack) {
        console.error(`   Details: ${error.stack.split('\n')[0]}`);
      }
    }
    return false;
  }
}

/**
 * Main verification function.
 */
async function main() {
  console.log('🚀 Starting API Key Verification...\n');
  console.log('=' .repeat(50));

  const openaiValid = await testOpenAIKey();
  const deepgramValid = await testDeepgramKey();

  console.log('\n' + '='.repeat(50));
  console.log('\n📊 Verification Summary:');
  console.log(`  OpenAI:   ${openaiValid ? '✅ VALID' : '❌ INVALID'}`);
  console.log(`  Deepgram: ${deepgramValid ? '✅ VALID' : '❌ INVALID'}`);

  if (openaiValid && deepgramValid) {
    console.log('\n🎉 All API keys are valid and ready to use!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some API keys are invalid. Please check your .env.local file.');
    process.exit(1);
  }
}

// Run verification
main().catch(error => {
  console.error('\n❌ Unexpected error during verification:', error);
  process.exit(1);
});

