import coinglassService from './coinglassService.js';
import agentceliService from './agentceliService.js';

// Live Data Service for TrustLogiq
class LiveDataService {
  constructor() {
    this.subscribers = new Map();
    this.isPolling = false;
    this.pollInterval = null;
    this.coinglassData = null;
    this.agentceliData = null;
    this.coinglassUnsubscribe = null;
    this.agentceliUnsubscribe = null;
  }

  // Initialize Coinglass data subscription
  initCoinglass() {
    if (this.coinglassUnsubscribe) return;
    
    this.coinglassUnsubscribe = coinglassService.subscribe((data) => {
      this.coinglassData = data;
    });
  }

  // Get real BTC and ETH data - no simulations allowed
  generateLiveMetrics() {
    // Only return real Coinglass data if available
    let realData = {};
    if (this.coinglassData) {
      realData = {
        btc: {
          symbol: 'BTC',
          fundingRate: this.coinglassData.btc?.fundingRate,
          fundingRatePercent: ((this.coinglassData.btc?.fundingRate || 0) * 100).toFixed(4) + '%',
          timestamp: this.coinglassData.btc?.timestamp
        },
        eth: {
          symbol: 'ETH',
          fundingRate: this.coinglassData.eth?.fundingRate,
          fundingRatePercent: ((this.coinglassData.eth?.fundingRate || 0) * 100).toFixed(4) + '%',
          timestamp: this.coinglassData.eth?.timestamp
        },
        apiSource: this.coinglassData.source,
        coinglassStatus: this.coinglassData.error ? 'error' : 'connected',
        lastUpdated: this.coinglassData.lastUpdated
      };
    }

    // Only return data if we have real data
    if (!this.coinglassData) {
      return null;
    }

    return realData;
  }

  // Subscribe to live data updates
  subscribe(callback) {
    const id = Date.now().toString();
    this.subscribers.set(id, callback);
    
    // Initialize Coinglass connection
    this.initCoinglass();
    
    // Start polling if this is the first subscriber
    if (this.subscribers.size === 1 && !this.isPolling) {
      this.startPolling();
    }

    // Return unsubscribe function
    return () => {
      this.subscribers.delete(id);
      if (this.subscribers.size === 0) {
        this.stopPolling();
      }
    };
  }

  // Start polling for data updates
  startPolling(interval = 5000) { // 5 seconds for UI updates
    if (this.isPolling) return;
    
    this.isPolling = true;
    this.pollInterval = setInterval(() => {
      const data = this.generateLiveMetrics();
      this.notifySubscribers(data);
    }, interval);

    // Immediately send initial data
    const initialData = this.generateLiveMetrics();
    this.notifySubscribers(initialData);
  }

  // Stop polling
  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    if (this.coinglassUnsubscribe) {
      this.coinglassUnsubscribe();
      this.coinglassUnsubscribe = null;
    }
    this.isPolling = false;
  }

  // Notify all subscribers with new data
  notifySubscribers(data) {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error notifying subscriber:', error);
      }
    });
  }

  // Get shareable data for other websites
  async getShareableData() {
    const metrics = this.generateLiveMetrics();
    const coinglassShareable = await coinglassService.getShareableData();
    
    return {
      source: 'trustlogiq',
      timestamp: new Date().toISOString(),
      data: {
        securityMetrics: metrics,
        coinglass: coinglassShareable.data,
        combinedStatus: {
          uptime: metrics.uptime,
          threats: metrics.activeThreats,
          btcData: metrics.coinglassStatus === 'connected'
        }
      }
    };
  }

  // No historical data - only real-time data allowed
  async fetchHistoricalData(timeRange = '24h') {
    throw new Error('Historical data not available - only real-time data is provided');
  }
}

export default new LiveDataService();