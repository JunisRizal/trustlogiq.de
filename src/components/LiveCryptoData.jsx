import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Activity, TrendingUp, TrendingDown, Wifi, WifiOff } from 'lucide-react';

const LiveCryptoData = () => {
  const [cryptoData, setCryptoData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    let unsubscribe;
    let retryTimeout;

    const connectToLiveData = async () => {
      try {
        // Import the live data service
        const { default: liveDataService } = await import('../services/liveDataService.js');
        
        // Subscribe to live updates
        unsubscribe = liveDataService.subscribe((data) => {
          if (data) {
            setCryptoData(data);
            setIsConnected(true);
            setLastUpdate(new Date().toLocaleTimeString());
          } else {
            setIsConnected(false);
          }
        });

        console.log('Connected to live crypto data');
      } catch (error) {
        console.error('Failed to connect to live data:', error);
        setIsConnected(false);
        
        // Retry connection after 5 seconds
        retryTimeout = setTimeout(connectToLiveData, 5000);
      }
    };

    connectToLiveData();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
    };
  }, []);

  const getFundingRateStatus = (rate) => {
    if (!rate) return 'neutral';
    const numRate = parseFloat(rate);
    if (numRate > 0.005) return 'high-positive';
    if (numRate > 0) return 'positive';
    if (numRate < -0.005) return 'high-negative';
    return 'negative';
  };

  const getFundingRateColor = (status) => {
    switch (status) {
      case 'high-positive': return 'text-red-400';
      case 'positive': return 'text-green-400';
      case 'high-negative': return 'text-red-400';
      case 'negative': return 'text-orange-400';
      default: return 'text-gray-400';
    }
  };

  const getFundingRateIcon = (status) => {
    switch (status) {
      case 'high-positive':
      case 'positive':
        return <TrendingUp className="w-4 h-4" />;
      case 'high-negative':
      case 'negative':
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  if (!cryptoData) {
    return (
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-white">
            <span className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Live Crypto Data
            </span>
            <div className="flex items-center space-x-2">
              <WifiOff className="w-4 h-4 text-red-400" />
              <Badge variant="destructive">Connecting...</Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-400">Connecting to live data feed...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-white">
            <span className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Live Crypto Data
            </span>
            <div className="flex items-center space-x-2">
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-green-400" />
                  <Badge className="bg-green-600/20 text-green-200">LIVE</Badge>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-400" />
                  <Badge variant="destructive">OFFLINE</Badge>
                </>
              )}
            </div>
          </CardTitle>
          {lastUpdate && (
            <p className="text-xs text-gray-400">Last update: {lastUpdate}</p>
          )}
        </CardHeader>
      </Card>

      {/* BTC and ETH Data */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* BTC Card */}
        {cryptoData.btc && (
          <Card className="bg-slate-800/50 border-slate-700 hover:border-orange-500/50 transition-all duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-white">
                <span className="flex items-center">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">₿</span>
                  </div>
                  Bitcoin
                </span>
                <Badge variant="outline">BTC</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Funding Rate:</span>
                <div className="flex items-center space-x-2">
                  {getFundingRateIcon(getFundingRateStatus(cryptoData.btc.fundingRate))}
                  <span className={`font-bold ${getFundingRateColor(getFundingRateStatus(cryptoData.btc.fundingRate))}`}>
                    {cryptoData.btc.fundingRatePercent}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Raw Rate:</span>
                <span className="text-blue-200 font-mono text-sm">
                  {cryptoData.btc.fundingRate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Updated:</span>
                <span className="text-gray-400 text-sm">
                  {new Date(cryptoData.btc.timestamp).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ETH Card */}
        {cryptoData.eth && (
          <Card className="bg-slate-800/50 border-slate-700 hover:border-blue-500/50 transition-all duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-white">
                <span className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">Ξ</span>
                  </div>
                  Ethereum
                </span>
                <Badge variant="outline">ETH</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Funding Rate:</span>
                <div className="flex items-center space-x-2">
                  {getFundingRateIcon(getFundingRateStatus(cryptoData.eth.fundingRate))}
                  <span className={`font-bold ${getFundingRateColor(getFundingRateStatus(cryptoData.eth.fundingRate))}`}>
                    {cryptoData.eth.fundingRatePercent}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Raw Rate:</span>
                <span className="text-blue-200 font-mono text-sm">
                  {cryptoData.eth.fundingRate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Updated:</span>
                <span className="text-gray-400 text-sm">
                  {new Date(cryptoData.eth.timestamp).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Data Source Info */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <span className="text-gray-400">Source:</span>
              <Badge variant="outline">{cryptoData.apiSource}</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-400">Status:</span>
              <Badge variant={cryptoData.coinglassStatus === 'connected' ? 'default' : 'destructive'}>
                {cryptoData.coinglassStatus}
              </Badge>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-600">
            <p className="text-xs text-gray-500">
              Funding rates update every 30 seconds. Positive rates indicate long positions are paying shorts, negative rates indicate shorts are paying longs.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LiveCryptoData;