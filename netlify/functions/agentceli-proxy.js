// Netlify Function to proxy AgentCeli data
// This allows your deployed site to access AgentCeli data

export async function handler(event, context) {
  // Enable CORS for all origins
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    // Your AgentCeli server (when running locally or on VPS)
    const AGENTCELI_URL = process.env.AGENTCELI_URL || 'http://localhost:8080';
    
    // Extract the path from the Netlify function request
    const path = event.path.replace('/.netlify/functions/agentceli-proxy', '') || '/api/status';
    
    console.log(`Proxying request to: ${AGENTCELI_URL}${path}`);
    
    // Fetch from your local/VPS AgentCeli
    const response = await fetch(`${AGENTCELI_URL}${path}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'TrustLogiq-Netlify-Proxy'
      },
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`AgentCeli responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    // Add TrustLogiq branding to the data
    const enhancedData = {
      ...data,
      source: 'TrustLogiq-AgentCeli',
      proxy: 'Netlify-Function',
      timestamp: new Date().toISOString()
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(enhancedData)
    };

  } catch (error) {
    console.error('AgentCeli proxy error:', error);
    
    // Return cached/fallback data or error
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'AgentCeli service temporarily unavailable',
        message: error.message,
        timestamp: new Date().toISOString(),
        fallback: true
      })
    };
  }
}