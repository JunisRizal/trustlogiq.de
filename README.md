# TrustLogiq Blue - Live Crypto Data API

## Overview
TrustLogiq Blue provides real-time cryptocurrency data aggregation from multiple sources including Coinglass, AgentCeli, and Santiment APIs. The system offers live data feeds for funding rates, prices, social sentiment, and market metrics.

## Live API Endpoints

### Base URL
- **Production**: `https://app.trustlogiq.store`
- **Development**: `http://localhost:8888`

### Available Endpoints

#### Primary Data Endpoints
- **`/api/v1/live-data`** - Combined TrustLogiq metrics + Coinglass + AgentCeli data
- **`/api/v1/btc-open-interest`** - Specific BTC funding rates from Coinglass
- **`/api/v1/crypto-prices`** - Live BTC/ETH/SOL/XRP prices from AgentCeli
- **`/api/v1/shareable-data`** - All sources combined (TrustLogiq + Coinglass + AgentCeli + Santiment)
- **`/api/v1/health`** - System status and service availability

### Complete API URLs (Production)
```
https://app.trustlogiq.store/api/v1/live-data
https://app.trustlogiq.store/api/v1/btc-open-interest
https://app.trustlogiq.store/api/v1/crypto-prices
https://app.trustlogiq.store/api/v1/shareable-data
https://app.trustlogiq.store/api/v1/health
```

## Data Sources

### 1. Coinglass Service
- **BTC & ETH funding rates** from Binance
- **Rate limiting**: 30-second intervals
- **Real-time polling** with subscription model
- **Supported coins** endpoint

### 2. AgentCeli Service
- **Live crypto prices** for BTC, ETH, SOL, XRP
- **Market metrics**: Total market cap, Fear & Greed index
- **Multi-environment support**: Netlify functions + local fallback
- **Exchange aggregation** for detailed price data

### 3. Santiment Service
- **Social sentiment analysis** for BTC & ETH
- **Social volume trends** and engagement metrics
- **Trending words/topics** (24h cycles)
- **Price data** with historical trends
- **Multi-asset comparisons** and rankings

## Available Data Points

✅ **BTC/ETH Funding Rates** (Coinglass)  
✅ **Live Crypto Prices** (AgentCeli)  
✅ **Market Cap & Fear/Greed** (AgentCeli)  
✅ **Social Sentiment** (Santiment)  
✅ **Social Volume Trends** (Santiment)  
✅ **Trending Topics** (Santiment)  
✅ **Multi-asset Analysis** (Santiment)  
✅ **Real-time Data Aggregation**  
✅ **External API Endpoints**  

## API Response Format

All endpoints return JSON with standardized format:
```json
{
  "success": true,
  "timestamp": "2025-01-23T10:30:00.000Z",
  "data": {
    // Endpoint-specific data
  },
  "source": "endpoint-name"
}
```

## CORS Support
All API endpoints include CORS headers for cross-origin requests:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type`

## Update Intervals
- **Coinglass**: 30 seconds (API rate limit)
- **AgentCeli**: 60 seconds
- **Santiment**: 5 minutes
- **Live Data Service**: 5 seconds (UI updates)

## Usage for Internal Systems

These API endpoints can be used by other internal systems to access live crypto data. All endpoints are designed for high-frequency access with proper caching and rate limiting.

### Example Usage
```javascript
// Get all live data
fetch('https://app.trustlogiq.store/api/v1/live-data')
  .then(response => response.json())
  .then(data => console.log(data));

// Get specific BTC funding rates
fetch('https://app.trustlogiq.store/api/v1/btc-open-interest')
  .then(response => response.json())
  .then(data => console.log(data));
```

## Deployment
- **Platform**: Netlify
- **Functions**: Serverless functions handle API routing
- **Build**: Automatic deployment from main branch
- **Environment**: Node.js 18

## Project Structure
```
src/
├── api/
│   └── dataEndpoints.js          # API endpoint handlers
├── components/
│   ├── LiveCryptoData.jsx        # BTC/ETH funding rates UI
│   └── SocialInsightsComponent.jsx # Social metrics UI
└── services/
    ├── coinglassService.js       # Coinglass API integration
    ├── agentceliService.js       # AgentCeli API integration
    ├── santimentService.js       # Santiment API integration
    └── liveDataService.js        # Central data orchestration
```