// AgentCeli Service for TrustLogiq-Blue
// Connects to AgentCeli's LIVE crypto data stream

class AgentCeliService {
  constructor() {
    // Detect if running on Netlify or locally
    this.isNetlify = window.location.hostname.includes('netlify') || 
                     window.location.hostname.includes('trustlogiq');
    
    this.agentceliApiUrl = this.isNetlify 
      ? '/.netlify/functions/agentceli-proxy'  // Netlify function
      : 'http://localhost:8080';               // Local AgentCeli
    
    this.subscribers = new Map();
    this.cachedData = null;
    this.lastFetch = 0;
    this.cacheTimeout = 30000; // 30 seconds cache
    this.isPolling = false;
    this.pollInterval = null;
    
    console.log(`🐙 AgentCeli Service initialized for ${this.isNetlify ? 'Netlify' : 'Local'} environment`);
  }

  // Get live crypto data from AgentCeli
  async fetchLiveCryptoData() {
    try {
      console.log('🐙 Fetching live crypto data from AgentCeli...');
      
      // Try API first
      const response = await fetch(`${this.agentceliApiUrl}/api/prices`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });

      if (response.ok) {
        const data = await response.json();
        
        // Transform AgentCeli data for TrustLogiq
        const transformedData = {
          timestamp: data.timestamp,
          source: 'AgentCeli_LIVE',
          cryptoData: {
            btc: {
              price: data.btc,
              change24h: this.calculateChange(data.btc), // Will get from detailed endpoint
              marketCap: data.market_cap
            },
            eth: {
              price: data.eth,
              change24h: this.calculateChange(data.eth)
            },
            sol: {
              price: data.sol,
              change24h: this.calculateChange(data.sol)
            },
            xrp: {
              price: data.xrp,
              change24h: this.calculateChange(data.xrp)
            }
          },
          marketMetrics: {
            totalMarketCap: data.market_cap,
            fearGreedIndex: data.fear_greed,
            sentiment: this.getSentimentLabel(data.fear_greed)
          },
          status: 'live',
          dataAuthenticity: 'VERIFIED_LIVE'
        };

        this.cachedData = transformedData;
        this.lastFetch = Date.now();
        
        console.log('✅ AgentCeli data received and cached');
        return transformedData;
      }
    } catch (error) {
      console.warn('⚠️ AgentCeli API not available, trying file fallback:', error.message);
    }

    // Fallback to file system if API is not available
    return await this.fetchFromFileSystem();
  }

  // Fallback: Read from AgentCeli data files
  async fetchFromFileSystem() {
    try {
      // This would typically be done server-side or through a proxy
      // For now, return cached data if available
      if (this.cachedData && (Date.now() - this.lastFetch) < this.cacheTimeout * 2) {
        console.log('📁 Using cached AgentCeli data (file fallback)');
        return this.cachedData;
      }

      throw new Error('File system access not available in browser');
    } catch (error) {
      console.error('❌ Could not fetch AgentCeli data:', error.message);
      return null;
    }
  }

  // Get detailed data for a specific crypto
  async getCryptoDetails(symbol) {
    try {
      const response = await fetch(`${this.agentceliApiUrl}/api/price/${symbol}`, {
        timeout: 5000
      });

      if (response.ok) {
        const data = await response.json();
        return {
          symbol: data.symbol,
          exchanges: data.exchanges,
          timestamp: data.timestamp,
          source: 'AgentCeli_MULTI_EXCHANGE'
        };
      }
    } catch (error) {
      console.warn(`Could not fetch ${symbol} details:`, error.message);
    }
    return null;
  }

  // Get market overview from AgentCeli
  async getMarketOverview() {
    try {
      const response = await fetch(`${this.agentceliApiUrl}/api/market`, {
        timeout: 5000
      });

      if (response.ok) {
        const data = await response.json();
        return {
          marketCap: data.market_cap,
          fearGreed: data.fear_greed,
          coinsUp: data.coins_up,
          coinsDown: data.coins_down,
          timestamp: data.timestamp,
          source: 'AgentCeli_MARKET_DATA'
        };
      }
    } catch (error) {
      console.warn('Could not fetch market overview:', error.message);
    }
    return null;
  }

  // Subscribe to live data updates
  subscribe(callback) {
    const id = Date.now().toString();
    this.subscribers.set(id, callback);
    
    // Start polling if this is the first subscriber
    if (this.subscribers.size === 1 && !this.isPolling) {
      this.startPolling();
    }

    // Send initial data
    if (this.cachedData) {
      callback(this.cachedData);
    }

    // Return unsubscribe function
    return () => {
      this.subscribers.delete(id);
      if (this.subscribers.size === 0) {
        this.stopPolling();
      }
    };
  }

  // Start polling for AgentCeli updates
  startPolling(interval = 60000) { // 1 minute - don't overload AgentCeli
    if (this.isPolling) return;
    
    console.log('🔄 Starting AgentCeli data polling...');
    this.isPolling = true;
    
    // Fetch initial data
    this.fetchLiveCryptoData().then(data => {
      if (data) {
        this.notifySubscribers(data);
      }
    });
    
    // Set up polling
    this.pollInterval = setInterval(async () => {
      const data = await this.fetchLiveCryptoData();
      if (data) {
        this.notifySubscribers(data);
      }
    }, interval);
  }

  // Stop polling
  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    this.isPolling = false;
    console.log('⏹️ AgentCeli polling stopped');
  }

  // Notify all subscribers
  notifySubscribers(data) {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error notifying AgentCeli subscriber:', error);
      }
    });
  }

  // Check AgentCeli connection status
  async checkStatus() {
    try {
      const response = await fetch(`${this.agentceliApiUrl}/api/status`, {
        timeout: 3000
      });

      if (response.ok) {
        const data = await response.json();
        return {
          connected: true,
          status: data.status,
          lastUpdate: data.last_update,
          dataAvailable: data.data_available
        };
      }
    } catch (error) {
      // AgentCeli not running
    }

    return {
      connected: false,
      status: 'offline',
      lastUpdate: null,
      dataAvailable: false
    };
  }

  // Get shareable data for other websites (TrustLogiq API)
  async getShareableData() {
    const cryptoData = await this.fetchLiveCryptoData();
    const status = await this.checkStatus();
    
    return {
      source: 'TrustLogiq-AgentCeli',
      timestamp: new Date().toISOString(),
      data: {
        cryptoPrices: cryptoData?.cryptoData || null,
        marketMetrics: cryptoData?.marketMetrics || null,
        agentceliStatus: status,
        dataAuthenticity: cryptoData?.dataAuthenticity || 'OFFLINE'
      },
      success: !!cryptoData
    };
  }

  // Helper: Calculate change percentage (placeholder)
  calculateChange(price) {
    // This would ideally come from AgentCeli's change data
    // For now, return 0 as placeholder
    return 0;
  }

  // Helper: Get sentiment label from Fear & Greed index
  getSentimentLabel(value) {
    if (!value) return 'Unknown';
    if (value < 25) return 'Extreme Fear';
    if (value < 45) return 'Fear';
    if (value < 55) return 'Neutral';
    if (value < 75) return 'Greed';
    return 'Extreme Greed';
  }

  // Cleanup
  destroy() {
    this.stopPolling();
    this.subscribers.clear();
    this.cachedData = null;
  }
}

export default new AgentCeliService();