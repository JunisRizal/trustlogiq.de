// Netlify Function to serve API endpoints
import dataEndpoints from '../../src/api/dataEndpoints.js';

// Name-based Whitelist - Authorized systems and users
const ALLOWED_NAMES = [
  'Agents-main3',
  'AgentCeli', 
  'AgentJuni',
  'me myself and I',
  'localhost'
];

// For now, allow all IPs since name-based auth is configured elsewhere
const ALLOWED_IPS = [
  '0.0.0.0/0'  // Allow all - name-based filtering handles security
];

// Check if IP is in whitelist
function isIPAllowed(clientIP) {
  if (!clientIP) return false;
  
  // Handle multiple IPs (comma-separated from X-Forwarded-For)
  const firstIP = clientIP.split(',')[0].trim();
  
  return ALLOWED_IPS.some(allowedIP => {
    // Exact match
    if (firstIP === allowedIP) return true;
    
    // CIDR range check (basic implementation)
    if (allowedIP.includes('/')) {
      const [network, bits] = allowedIP.split('/');
      // For now, allow the check - you can implement proper CIDR matching
      return firstIP.startsWith(network.split('.').slice(0, Math.floor(bits/8)).join('.'));
    }
    
    return false;
  });
}

export const handler = async (event, context) => {
  const { path, httpMethod } = event;
  
  // Get client IP from various headers
  const clientIP = event.headers['x-forwarded-for'] || 
                   event.headers['x-real-ip'] || 
                   event.headers['cf-connecting-ip'] || 
                   event.requestContext?.identity?.sourceIp;
  
  // IP Whitelist Security Check
  if (!isIPAllowed(clientIP)) {
    return {
      statusCode: 403,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: false,
        error: 'Access denied - IP not whitelisted',
        clientIP: clientIP, // Remove this in production for security
        timestamp: new Date().toISOString()
      })
    };
  }
  
  // Extract API path from Netlify function path
  const apiPath = path.replace('/.netlify/functions/api', '');
  
  // Handle CORS preflight
  if (httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: dataEndpoints.getCORSHeaders(),
      body: JSON.stringify({ message: 'CORS preflight successful' })
    };
  }

  try {
    // Handle API request
    const result = await dataEndpoints.handleRequest(apiPath, httpMethod);
    
    return {
      statusCode: result.success ? 200 : 400,
      headers: dataEndpoints.getCORSHeaders(),
      body: JSON.stringify(result)
    };
    
  } catch (error) {
    return {
      statusCode: 500,
      headers: dataEndpoints.getCORSHeaders(),
      body: JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      })
    };
  }
};