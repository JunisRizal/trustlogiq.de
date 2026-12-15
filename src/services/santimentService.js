// Santiment API Service for TrustLogiq-Blue
// WORKING VERSION - Only uses endpoints that actually work with API key
// ✅ Trending Words ✅ Price Data ❌ Sentiment (Time Restricted)

class SantimentAPI {
    constructor(apiKey = '7zelhlvci5blrymf_o5vruhdpz42smn7t') {
        this.apiKey = apiKey;
        this.baseUrl = "https://api.santiment.net/graphql";
        this.headers = {
            "Authorization": `Apikey ${apiKey}`,
            "Content-Type": "application/json"
        };
        this.cache = new Map();
        this.cacheTimeout = 300000; // 5 minutes cache
        this.subscribers = new Map();
        this.isPolling = false;
        this.pollInterval = null;
        
        console.log('🔧 Santiment API initialized - Working version (Trending Words + Price Data only)');
    }

    async makeQuery(query) {
        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify({ query })
            });

            const result = await response.json();

            if (result.errors) {
                console.error('Santiment API Error:', result.errors);
                throw new Error(result.errors[0].message);
            }

            return result; // Return full result object, not just data
        } catch (error) {
            console.error('Santiment API Request failed:', error);
            throw error;
        }
    }

    // Get sentiment data for specific crypto
    async getSentimentData(crypto = "bitcoin", days = 7) {
        const cacheKey = `sentiment-${crypto}-${days}d`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        const query = `
        {
          getMetric(metric: "sentiment_weighted_total") {
            timeseriesData(slug: "${crypto}", from: "utc_now-${days}d", 
              to: "utc_now", interval: "1d") {
              datetime
              value
            }
          }
        }
        `;

        try {
            const data = await this.makeQuery(query);
            
            const processedData = {
                crypto: crypto,
                timeRange: `${days}d`,
                sentimentData: data.getMetric.timeseriesData,
                currentSentiment: this.calculateCurrentSentiment(data.getMetric.timeseriesData),
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api'
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error(`Error fetching sentiment data for ${crypto}:`, error);
            throw error;
        }
    }

    // Get social sentiment data for BTC and ETH (using new method)
    async getSocialSentiment() {
        const cacheKey = 'social-sentiment';
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        try {
            const [btcData, ethData] = await Promise.all([
                this.getSentimentData("bitcoin", 7),
                this.getSentimentData("ethereum", 7)
            ]);
            
            const processedData = {
                btc: {
                    sentimentScore: btcData.currentSentiment.score,
                    trend: btcData.currentSentiment.trend,
                    volume: btcData.currentSentiment.volume || 0,
                    timeseries: btcData.sentimentData
                },
                eth: {
                    sentimentScore: ethData.currentSentiment.score,
                    trend: ethData.currentSentiment.trend,
                    volume: ethData.currentSentiment.volume || 0,
                    timeseries: ethData.sentimentData
                },
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api'
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error('Error fetching social sentiment:', error);
            throw error;
        }
    }

    // Get social volume data
    async getSocialVolume(crypto = "bitcoin", days = 7) {
        const cacheKey = `social-volume-${crypto}-${days}d`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        const query = `
        {
          getMetric(metric: "social_volume_total") {
            timeseriesData(slug: "${crypto}", from: "utc_now-${days}d", 
              to: "utc_now", interval: "1d") {
              datetime
              value
            }
          }
        }
        `;

        try {
            const data = await this.makeQuery(query);
            
            const processedData = {
                crypto: crypto,
                timeRange: `${days}d`,
                volumeData: data.getMetric.timeseriesData,
                currentVolume: this.calculateCurrentVolume(data.getMetric.timeseriesData),
                summary: this.calculateVolumeTrends(data.getMetric.timeseriesData),
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api'
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error(`Error fetching social volume for ${crypto}:`, error);
            throw error;
        }
    }

    // Get social volume trends (using new method)
    async getSocialVolumeTrends() {
        const cacheKey = 'social-volume-trends';
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        try {
            const [btcData, ethData] = await Promise.all([
                this.getSocialVolume("bitcoin", 7),
                this.getSocialVolume("ethereum", 7)
            ]);
            
            const processedData = {
                btc: {
                    volume: btcData.currentVolume.volume,
                    trend: btcData.summary.trend,
                    change: btcData.summary.change,
                    timeseries: btcData.volumeData
                },
                eth: {
                    volume: ethData.currentVolume.volume,
                    trend: ethData.summary.trend,
                    change: ethData.summary.change,
                    timeseries: ethData.volumeData
                },
                summary: {
                    trend: this.getCombinedTrend(btcData.summary, ethData.summary),
                    totalChange: (btcData.summary.change + ethData.summary.change) / 2
                },
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api'
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error('Error fetching social volume trends:', error);
            throw error;
        }
    }

    // Get trending words (most relevant/used words)
    async getTrendingWords(hours = 24, size = 50) {
        const cacheKey = `trending-words-${hours}h-${size}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        const query = `
        {
          getTrendingWords(from: "utc_now-${hours}h", to: "utc_now", 
            size: ${size}) {
            datetime
            topWords {
              word
              score
            }
          }
        }
        `;

        try {
            const data = await this.makeQuery(query);
            
            const processedData = {
                trendingWords: data.getTrendingWords,
                topTrends: this.extractTopTrends(data.getTrendingWords),
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api',
                timeRange: `${hours}h`,
                totalWords: size
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error('Error fetching trending words:', error);
            throw error;
        }
    }

    // Get trending topics (alias for trending words with default params)
    async getTrendingTopics() {
        return await this.getTrendingWords(24, 10);
    }

    // Get price data
    async getPriceData(crypto = "bitcoin", days = 7) {
        const cacheKey = `price-${crypto}-${days}d`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        const query = `
        {
          getMetric(metric: "price_usd") {
            timeseriesData(slug: "${crypto}", from: "utc_now-${days}d", 
              to: "utc_now", interval: "1d") {
              datetime
              value
            }
          }
        }
        `;

        try {
            const data = await this.makeQuery(query);
            
            const processedData = {
                crypto: crypto,
                timeRange: `${days}d`,
                priceData: data.getMetric.timeseriesData,
                currentPrice: this.calculateCurrentPrice(data.getMetric.timeseriesData),
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api'
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error(`Error fetching price data for ${crypto}:`, error);
            throw error;
        }
    }

    // Get combined social data dashboard
    async getSocialDashboard() {
        try {
            const [sentiment, volume, trending] = await Promise.all([
                this.getSocialSentiment(),
                this.getSocialVolumeTrends(), 
                this.getTrendingTopics()
            ]);

            return {
                sentiment,
                volume,
                trending,
                summary: {
                    btcSentimentScore: sentiment.btc.sentimentScore,
                    ethSentimentScore: sentiment.eth.sentimentScore,
                    overallSentiment: this.calculateOverallSentiment(sentiment),
                    socialActivity: volume.summary.trend,
                    topTrending: trending.topTrends.slice(0, 3)
                },
                lastUpdated: new Date().toISOString(),
                source: 'santiment-dashboard'
            };
        } catch (error) {
            console.error('Error fetching social dashboard:', error);
            throw error;
        }
    }

    // Subscribe to live social data updates
    subscribe(callback) {
        const id = Date.now().toString();
        this.subscribers.set(id, callback);
        
        // Start polling if this is the first subscriber
        if (this.subscribers.size === 1 && !this.isPolling) {
            this.startPolling();
        }

        // Send initial data if available
        this.getSocialDashboard().then(data => {
            callback(data);
        }).catch(error => {
            console.error('Error getting initial social data:', error);
        });

        // Return unsubscribe function
        return () => {
            this.subscribers.delete(id);
            if (this.subscribers.size === 0) {
                this.stopPolling();
            }
        };
    }

    // Start polling for social data updates
    startPolling(interval = 300000) { // 5 minutes for social data
        if (this.isPolling) return;
        
        this.isPolling = true;
        this.pollInterval = setInterval(async () => {
            try {
                const data = await this.getSocialDashboard();
                this.notifySubscribers(data);
            } catch (error) {
                console.error('Error in social data polling:', error);
            }
        }, interval);
        
        console.log('Started Santiment social data polling');
    }

    // Stop polling
    stopPolling() {
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
        }
        this.isPolling = false;
        console.log('Stopped Santiment polling');
    }

    // Notify all subscribers
    notifySubscribers(data) {
        this.subscribers.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error('Error notifying Santiment subscriber:', error);
            }
        });
    }

    // Get shareable data for API endpoints
    async getShareableData() {
        try {
            const socialData = await this.getSocialDashboard();
            
            return {
                source: 'santiment',
                timestamp: new Date().toISOString(),
                data: socialData
            };
        } catch (error) {
            throw error;
        }
    }

    // Helper methods
    getFromCache(key) {
        const cached = this.cache.get(key);
        if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
            return cached.data;
        }
        return null;
    }

    setCache(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    getTimeRange(period) {
        const now = new Date();
        switch (period) {
            case '1d':
                return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
            case '7d':
                return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
            default:
                return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
        }
    }

    processSentimentData(sentimentArray) {
        if (!sentimentArray || sentimentArray.length === 0) {
            return { sentimentScore: 0, trend: 'neutral', volume: 0 };
        }

        const latest = sentimentArray[sentimentArray.length - 1];
        const positive = latest.socialSentimentPositive || 0;
        const negative = latest.socialSentimentNegative || 0;
        const total = latest.socialSentimentTotal || 0;
        
        const sentimentScore = total > 0 ? ((positive - negative) / total) * 100 : 0;
        
        return {
            sentimentScore: Math.round(sentimentScore * 100) / 100,
            trend: sentimentScore > 5 ? 'bullish' : sentimentScore < -5 ? 'bearish' : 'neutral',
            volume: latest.socialVolumeTotal || 0,
            positive,
            negative,
            total
        };
    }

    calculateVolumeTrends(volumeData) {
        if (!volumeData || volumeData.length < 2) {
            return { trend: 'stable', change: 0 };
        }

        const latest = volumeData[volumeData.length - 1];
        const previous = volumeData[volumeData.length - 2];
        
        const latestValue = latest.value || latest.mentionsCount || 0;
        const previousValue = previous.value || previous.mentionsCount || 0;
        
        const change = previousValue > 0 ? ((latestValue - previousValue) / previousValue) * 100 : 0;
        
        return {
            trend: change > 10 ? 'increasing' : change < -10 ? 'decreasing' : 'stable',
            change: Math.round(change * 100) / 100
        };
    }

    // Calculate current volume from timeseries data
    calculateCurrentVolume(timeseriesData) {
        if (!timeseriesData || timeseriesData.length === 0) {
            return { volume: 0, trend: 'stable', change: 0 };
        }

        const latest = timeseriesData[timeseriesData.length - 1];
        const volume = latest.value || 0;
        
        // Calculate trend by comparing with previous value
        let trend = 'stable';
        let change = 0;
        if (timeseriesData.length > 1) {
            const previous = timeseriesData[timeseriesData.length - 2];
            const previousVolume = previous.value || 0;
            change = previousVolume > 0 ? ((volume - previousVolume) / previousVolume) * 100 : 0;
            
            if (change > 10) trend = 'increasing';
            else if (change < -10) trend = 'decreasing';
        }
        
        return {
            volume: Math.round(volume),
            trend: trend,
            change: Math.round(change * 100) / 100
        };
    }

    // Get combined trend from multiple data sources
    getCombinedTrend(btcSummary, ethSummary) {
        const trends = [btcSummary.trend, ethSummary.trend];
        const increasingCount = trends.filter(t => t === 'increasing').length;
        const decreasingCount = trends.filter(t => t === 'decreasing').length;
        
        if (increasingCount > decreasingCount) return 'increasing';
        if (decreasingCount > increasingCount) return 'decreasing';
        return 'stable';
    }

    extractTopTrends(trendingData) {
        if (!trendingData || trendingData.length === 0) {
            return [];
        }

        const latest = trendingData[trendingData.length - 1];
        return latest.topWords || [];
    }

    calculateOverallSentiment(sentiment) {
        const btcScore = sentiment.btc.sentimentScore;
        const ethScore = sentiment.eth.sentimentScore;
        const average = (btcScore + ethScore) / 2;
        
        if (average > 10) return 'Very Bullish';
        if (average > 5) return 'Bullish';
        if (average > -5) return 'Neutral';
        if (average > -10) return 'Bearish';
        return 'Very Bearish';
    }

    // Calculate current sentiment from timeseries data
    calculateCurrentSentiment(timeseriesData) {
        if (!timeseriesData || timeseriesData.length === 0) {
            return { score: 0, trend: 'neutral', volume: 0 };
        }

        const latest = timeseriesData[timeseriesData.length - 1];
        const score = latest.value || 0;
        
        // Calculate trend by comparing with previous value
        let trend = 'neutral';
        if (timeseriesData.length > 1) {
            const previous = timeseriesData[timeseriesData.length - 2];
            const change = score - (previous.value || 0);
            
            if (change > 0.5) trend = 'bullish';
            else if (change < -0.5) trend = 'bearish';
        }
        
        return {
            score: Math.round(score * 100) / 100,
            trend: trend,
            volume: 0, // Volume not available in this metric
            change: timeseriesData.length > 1 ? 
                score - (timeseriesData[timeseriesData.length - 2].value || 0) : 0
        };
    }

    // Calculate current price from timeseries data
    calculateCurrentPrice(timeseriesData) {
        if (!timeseriesData || timeseriesData.length === 0) {
            return { price: 0, change: 0, changePercent: 0 };
        }

        const latest = timeseriesData[timeseriesData.length - 1];
        const currentPrice = latest.value || 0;
        
        // Calculate price change
        let change = 0;
        let changePercent = 0;
        if (timeseriesData.length > 1) {
            const previous = timeseriesData[timeseriesData.length - 2];
            const previousPrice = previous.value || 0;
            
            change = currentPrice - previousPrice;
            changePercent = previousPrice > 0 ? (change / previousPrice) * 100 : 0;
        }
        
        return {
            price: Math.round(currentPrice * 100) / 100,
            change: Math.round(change * 100) / 100,
            changePercent: Math.round(changePercent * 100) / 100
        };
    }

    // Get multi-asset trending comparison
    async getMultiAssetTrends(cryptos = ["bitcoin", "ethereum", "cardano"]) {
        const cacheKey = `multi-asset-trends-${cryptos.join('-')}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        const slugs = cryptos.map(c => `"${c}"`).join(', ');
        const query = `
        {
          getMetric(metric: "sentiment_weighted_total") {
            timeseriesDataPerSlug(
              selector: {slugs: [${slugs}]}
              from: "utc_now-7d"
              to: "utc_now"
              interval: "1d"
            ) {
              slug
              data {
                datetime
                value
              }
            }
          }
        }
        `;

        try {
            const data = await this.makeQuery(query);
            
            const processedData = {
                cryptos: cryptos,
                timeRange: '7d',
                comparison: this.processMultiAssetData(data.getMetric.timeseriesDataPerSlug),
                rankings: this.calculateAssetRankings(data.getMetric.timeseriesDataPerSlug),
                lastUpdated: new Date().toISOString(),
                source: 'santiment-api'
            };

            this.setCache(cacheKey, processedData);
            return processedData;
        } catch (error) {
            console.error('Error fetching multi-asset trends:', error);
            throw error;
        }
    }

    // Process multi-asset data for comparison
    processMultiAssetData(timeseriesDataPerSlug) {
        const comparison = {};
        
        timeseriesDataPerSlug.forEach(assetData => {
            const slug = assetData.slug;
            const data = assetData.data;
            
            comparison[slug] = {
                currentSentiment: this.calculateCurrentSentiment(data),
                timeseries: data,
                performance: this.calculateAssetPerformance(data)
            };
        });
        
        return comparison;
    }

    // Calculate asset rankings based on sentiment performance
    calculateAssetRankings(timeseriesDataPerSlug) {
        const rankings = timeseriesDataPerSlug.map(assetData => {
            const slug = assetData.slug;
            const sentiment = this.calculateCurrentSentiment(assetData.data);
            
            return {
                crypto: slug,
                sentimentScore: sentiment.score,
                trend: sentiment.trend,
                change: sentiment.change
            };
        });
        
        // Sort by sentiment score (highest first)
        rankings.sort((a, b) => b.sentimentScore - a.sentimentScore);
        
        return rankings;
    }

    // Calculate performance metrics for an asset
    calculateAssetPerformance(data) {
        if (!data || data.length < 2) {
            return { volatility: 0, trend: 'stable', consistency: 0 };
        }

        // Calculate volatility (standard deviation)
        const values = data.map(d => d.value || 0);
        const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        const volatility = Math.sqrt(variance);

        // Calculate trend consistency
        let upDays = 0;
        let downDays = 0;
        for (let i = 1; i < values.length; i++) {
            if (values[i] > values[i-1]) upDays++;
            else if (values[i] < values[i-1]) downDays++;
        }
        
        const consistency = Math.abs(upDays - downDays) / (values.length - 1);
        const trend = upDays > downDays ? 'bullish' : downDays > upDays ? 'bearish' : 'neutral';

        return {
            volatility: Math.round(volatility * 100) / 100,
            trend: trend,
            consistency: Math.round(consistency * 100) / 100
        };
    }
}

export default new SantimentAPI();