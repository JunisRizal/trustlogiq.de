// API endpoints for sharing data with other websites
import liveDataService from '../services/liveDataService.js';
import coinglassService from '../services/coinglassService.js';
import agentceliService from '../services/agentceliService.js';

class DataEndpoints {
  constructor() {
    this.baseUrl = '/api/v1';
    this.setupRoutes();
  }

  // Setup API routes
  setupRoutes() {
    // This will be used by Netlify Functions or your server
    this.routes = {
      '/api/v1/live-data': this.getLiveData.bind(this),
      '/api/v1/btc-open-interest': this.getBTCOpenInterest.bind(this),
      '/api/v1/crypto-prices': this.getCryptoPrices.bind(this),
      '/api/v1/shareable-data': this.getShareableData.bind(this),
      '/api/v1/health': this.getHealthCheck.bind(this)
    };
  }

  // Get current live data
  async getLiveData() {
    try {
      const data = await liveDataService.getShareableData();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Get BTC Open Interest specifically
  async getBTCOpenInterest() {
    try {
      const data = await coinglassService.getShareableData();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        data: data.data.btcOpenInterest
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Get crypto prices from AgentCeli
  async getCryptoPrices() {
    try {
      const data = await agentceliService.getShareableData();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        data: data.data,
        source: 'TrustLogiq-AgentCeli-Live'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Get all shareable data (including AgentCeli)
  async getShareableData() {
    try {
      const liveData = await liveDataService.getShareableData();
      const coinglassData = await coinglassService.getShareableData();
      const agentceliData = await agentceliService.getShareableData();
      
      return {
        success: true,
        timestamp: new Date().toISOString(),
        data: {
          trustlogiq: liveData.data,
          coinglass: coinglassData.data,
          agentceli: agentceliData.data
        },
        sources: ['TrustLogiq', 'CoinGlass', 'AgentCeli']
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Health check endpoint
  async getHealthCheck() {
    return {
      success: true,
      timestamp: new Date().toISOString(),
      status: 'operational',
      services: {
        liveData: true,
        coinglass: coinglassService.cachedData ? true : false
      }
    };
  }

  // CORS headers for cross-origin requests
  getCORSHeaders() {
    return {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json'
    };
  }

  // Handle API request
  async handleRequest(path, method = 'GET') {
    const handler = this.routes[path];
    
    if (!handler) {
      return {
        success: false,
        error: 'Endpoint not found',
        timestamp: new Date().toISOString()
      };
    }

    if (method === 'OPTIONS') {
      return { success: true, message: 'CORS preflight' };
    }

    return await handler();
  }
}

export default new DataEndpoints();