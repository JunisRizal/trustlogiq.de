// Coinglass API Service - Rate limited to 30 seconds
class CoinglassService {
  constructor() {
    this.baseURL = 'https://open-api-v4.coinglass.com/api';
    this.apiKey = '6f91b0a93f6b41c681831c0bbf461459';
    this.headers = {
      'accept': 'application/json',
      'CG-API-KEY': this.apiKey
    };
    
    // Rate limiting - minimum 30 seconds between requests
    this.lastRequestTime = 0;
    this.minInterval = 30000; // 30 seconds
    this.cachedData = null;
    this.subscribers = new Map();
    this.intervalId = null;
  }

  // Fetch BTC and ETH funding rates with rate limiting
  async fetchCryptoFundingRates() {
    const now = Date.now();
    
    // Check if we can make a request (30 second minimum)
    if (now - this.lastRequestTime < this.minInterval) {
      console.log('Rate limited - returning cached data');
      return this.cachedData;
    }

    try {
      this.lastRequestTime = now;
      
      // Fetch BTC funding rate
      const btcResponse = await fetch(`${this.baseURL}/futures/funding-rate/history?exchange=Binance&symbol=BTCUSDT&interval=1d&limit=1`, {
        headers: this.headers
      });
      
      // Fetch ETH funding rate
      const ethResponse = await fetch(`${this.baseURL}/futures/funding-rate/history?exchange=Binance&symbol=ETHUSDT&interval=1d&limit=1`, {
        headers: this.headers
      });
      
      if (!btcResponse.ok || !ethResponse.ok) {
        throw new Error(`HTTP error! BTC status: ${btcResponse.status}, ETH status: ${ethResponse.status}`);
      }
      
      const btcResult = await btcResponse.json();
      const ethResult = await ethResponse.json();
      
      if (btcResult.code === '0' && ethResult.code === '0') {
        this.cachedData = {
          btc: {
            symbol: 'BTC',
            fundingRate: btcResult.data[0]?.close || 0,
            timestamp: btcResult.data[0]?.time || Date.now()
          },
          eth: {
            symbol: 'ETH',
            fundingRate: ethResult.data[0]?.close || 0,
            timestamp: ethResult.data[0]?.time || Date.now()
          },
          lastUpdated: new Date().toISOString(),
          source: 'coinglass-api'
        };
      }
      
      return this.cachedData;
      
    } catch (error) {
      console.error('Error fetching crypto funding rates:', error);
      throw error;
    }
  }

  // Start automatic polling every 30 seconds
  startPolling() {
    if (this.intervalId) {
      console.log('Polling already started');
      return;
    }

    // Fetch immediately
    this.fetchAndNotify();
    
    // Then every 30 seconds
    this.intervalId = setInterval(() => {
      this.fetchAndNotify();
    }, this.minInterval);
    
    console.log('Started BTC open interest polling every 30 seconds');
  }

  // Stop polling
  stopPolling() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Stopped polling');
    }
  }

  // Fetch data and notify subscribers
  async fetchAndNotify() {
    const data = await this.fetchCryptoFundingRates();
    this.notifySubscribers(data);
  }

  // Subscribe to data updates
  subscribe(callback) {
    const id = Date.now().toString();
    this.subscribers.set(id, callback);
    
    // Start polling if this is the first subscriber
    if (this.subscribers.size === 1) {
      this.startPolling();
    }

    // Send cached data immediately if available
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

  // Notify all subscribers
  notifySubscribers(data) {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error notifying subscriber:', error);
      }
    });
  }

  // Get supported coins (cached for 5 minutes)
  async getSupportedCoins() {
    const now = Date.now();
    
    if (this.coinsCache && (now - this.coinsCache.timestamp) < 300000) { // 5 minutes
      return this.coinsCache.data;
    }

    try {
      const response = await fetch(`${this.baseURL}/futures/supported-coins`, {
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      const coins = result.code === '0' ? result.data : [];
      
      this.coinsCache = {
        data: coins,
        timestamp: now
      };
      
      return coins;
      
    } catch (error) {
      console.error('Error fetching supported coins:', error);
      throw error;
    }
  }

  // Prepare data for sharing with other websites
  async getShareableData() {
    const openInterestData = this.cachedData;
    const coins = await this.getSupportedCoins();
    
    return {
      source: 'coinglass',
      timestamp: new Date().toISOString(),
      data: {
        btcOpenInterest: openInterestData,
        totalSupportedCoins: coins.length,
        apiStatus: openInterestData?.source || 'unknown',
        lastApiCall: new Date(this.lastRequestTime).toISOString()
      }
    };
  }
}

export default new CoinglassService();