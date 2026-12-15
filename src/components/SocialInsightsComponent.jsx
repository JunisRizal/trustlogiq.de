// SocialInsightsComponent.jsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { TrendingUp, TrendingDown, MessageSquare, Users, Hash, Activity, Wifi, WifiOff, RefreshCw } from 'lucide-react';

const SocialInsightsComponent = () => {
    const [trendingWords, setTrendingWords] = useState([]);
    const [socialData, setSocialData] = useState(null);
    const [multiAssetData, setMultiAssetData] = useState(null);
    const [priceData, setPriceData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [selectedCrypto, setSelectedCrypto] = useState('bitcoin');
    const [lastUpdate, setLastUpdate] = useState(null);

    const cryptoOptions = [
        'bitcoin', 'ethereum', 'cardano', 'solana', 'chainlink',
        'polkadot', 'avalanche', 'polygon', 'cosmos', 'near'
    ];

    useEffect(() => {
        fetchData();
        // Auto refresh every 5 minutes
        const interval = setInterval(fetchData, 300000);
        return () => clearInterval(interval);
    }, [selectedCrypto]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Import Santiment service
            const { default: santimentService } = await import('../services/santimentService.js');
            
            // Fetch all data in parallel
            const [
                trendingResponse,
                sentimentResponse, 
                volumeResponse,
                priceResponse,
                multiAssetResponse
            ] = await Promise.all([
                santimentService.getTrendingWords(24, 20),
                santimentService.getSentimentData(selectedCrypto, 7),
                santimentService.getSocialVolume(selectedCrypto, 7),
                santimentService.getPriceData(selectedCrypto, 7),
                santimentService.getMultiAssetTrends(['bitcoin', 'ethereum', 'cardano', 'solana'])
            ]);

            setTrendingWords(trendingResponse.topTrends || []);
            setSocialData({
                sentiment: sentimentResponse,
                volume: volumeResponse
            });
            setPriceData(priceResponse);
            setMultiAssetData(multiAssetResponse);
            setIsConnected(true);
            setLastUpdate(new Date().toLocaleTimeString());

        } catch (error) {
            console.error('Error fetching Santiment data:', error);
            setIsConnected(false);
        } finally {
            setLoading(false);
        }
    };

    const getSentimentColor = (score) => {
        if (score > 2) return 'text-green-400';
        if (score > 0) return 'text-green-300';
        if (score < -2) return 'text-red-400';
        if (score < 0) return 'text-red-300';
        return 'text-gray-400';
    };

    const getSentimentIcon = (trend) => {
        if (trend === 'bullish') return <TrendingUp className="w-4 h-4" />;
        if (trend === 'bearish') return <TrendingDown className="w-4 h-4" />;
        return <Activity className="w-4 h-4" />;
    };

    const formatPrice = (price) => {
        if (price >= 1000) {
            return `$${(price / 1000).toFixed(1)}k`;
        }
        return `$${price.toFixed(2)}`;
    };

    const getCryptoDisplayName = (crypto) => {
        const names = {
            bitcoin: 'Bitcoin (BTC)',
            ethereum: 'Ethereum (ETH)', 
            cardano: 'Cardano (ADA)',
            solana: 'Solana (SOL)',
            chainlink: 'Chainlink (LINK)',
            polkadot: 'Polkadot (DOT)',
            avalanche: 'Avalanche (AVAX)',
            polygon: 'Polygon (MATIC)',
            cosmos: 'Cosmos (ATOM)',
            near: 'Near (NEAR)'
        };
        return names[crypto] || crypto.toUpperCase();
    };

    if (loading && !socialData) {
        return (
            <div className="space-y-6">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between text-white">
                            <span className="flex items-center">
                                <MessageSquare className="w-5 h-5 mr-2" />
                                Social Insights
                            </span>
                            <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                                <Badge variant="outline">Loading...</Badge>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
                            <p className="text-gray-400">Loading social insights...</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header with Crypto Selector */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center justify-between text-white">
                        <span className="flex items-center">
                            <MessageSquare className="w-5 h-5 mr-2" />
                            Social Insights Dashboard
                        </span>
                        <div className="flex items-center space-x-3">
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
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={fetchData}
                                disabled={loading}
                            >
                                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                Refresh
                            </Button>
                        </div>
                    </CardTitle>
                    <div className="flex items-center space-x-4 mt-4">
                        <label className="text-sm text-gray-400">Select Crypto:</label>
                        <select 
                            value={selectedCrypto}
                            onChange={(e) => setSelectedCrypto(e.target.value)}
                            className="bg-slate-700 text-white px-3 py-2 rounded-md text-sm border border-slate-600"
                        >
                            {cryptoOptions.map(crypto => (
                                <option key={crypto} value={crypto}>
                                    {getCryptoDisplayName(crypto)}
                                </option>
                            ))}
                        </select>
                        {lastUpdate && (
                            <span className="text-xs text-gray-400">Updated: {lastUpdate}</span>
                        )}
                    </div>
                </CardHeader>
            </Card>

            {/* Current Asset Overview */}
            {socialData && priceData && (
                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-white">Price Data</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="text-2xl font-bold text-blue-400">
                                {formatPrice(priceData.currentPrice.price)}
                            </div>
                            <div className={`flex items-center space-x-2 ${
                                priceData.currentPrice.changePercent >= 0 ? 'text-green-400' : 'text-red-400'
                            }`}>
                                {priceData.currentPrice.changePercent >= 0 ? 
                                    <TrendingUp className="w-4 h-4" /> : 
                                    <TrendingDown className="w-4 h-4" />
                                }
                                <span>{priceData.currentPrice.changePercent.toFixed(2)}%</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-white">Sentiment Score</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className={`text-2xl font-bold ${getSentimentColor(socialData.sentiment.currentSentiment.score)}`}>
                                {socialData.sentiment.currentSentiment.score.toFixed(2)}
                            </div>
                            <div className="flex items-center space-x-2">
                                {getSentimentIcon(socialData.sentiment.currentSentiment.trend)}
                                <Badge variant={socialData.sentiment.currentSentiment.trend === 'bullish' ? 'default' : 
                                              socialData.sentiment.currentSentiment.trend === 'bearish' ? 'destructive' : 'outline'}>
                                    {socialData.sentiment.currentSentiment.trend}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-white">Social Volume</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="text-2xl font-bold text-purple-400">
                                {socialData.volume.currentVolume.volume.toLocaleString()}
                            </div>
                            <div className={`flex items-center space-x-2 ${
                                socialData.volume.summary.change >= 0 ? 'text-green-400' : 'text-red-400'
                            }`}>
                                {socialData.volume.summary.change >= 0 ? 
                                    <TrendingUp className="w-4 h-4" /> : 
                                    <TrendingDown className="w-4 h-4" />
                                }
                                <span>{socialData.volume.summary.change.toFixed(1)}%</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Trending Words */}
            {trendingWords.length > 0 && (
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-white">
                            <Hash className="w-5 h-5 mr-2" />
                            Trending Words (24h)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {trendingWords.slice(0, 12).map((trend, index) => (
                                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30">
                                    <span className="text-blue-200 font-medium">#{trend.word}</span>
                                    <span className="text-gray-400 text-xs">{trend.score?.toFixed(1)}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Multi-Asset Comparison */}
            {multiAssetData && (
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-white">
                            <Users className="w-5 h-5 mr-2" />
                            Multi-Asset Sentiment Rankings
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {multiAssetData.rankings.map((asset, index) => (
                                <div key={asset.crypto} className="flex items-center justify-between p-4 rounded-lg bg-slate-700/30">
                                    <div className="flex items-center space-x-4">
                                        <div className="text-lg font-bold text-blue-400">#{index + 1}</div>
                                        <div>
                                            <div className="text-white font-medium">{getCryptoDisplayName(asset.crypto)}</div>
                                            <div className="text-sm text-gray-400">
                                                Sentiment: {asset.sentimentScore.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        {getSentimentIcon(asset.trend)}
                                        <Badge variant={asset.trend === 'bullish' ? 'default' : 
                                                      asset.trend === 'bearish' ? 'destructive' : 'outline'}>
                                            {asset.trend}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Data Source Info */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-400">Data Source:</span>
                            <Badge variant="outline">Santiment API</Badge>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-400">Updates:</span>
                            <Badge variant="outline">Every 5 minutes</Badge>
                        </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-600">
                        <p className="text-xs text-gray-500">
                            Social sentiment data aggregated from Twitter, Reddit, Telegram and other platforms. 
                            Sentiment scores indicate market mood: positive values = bullish, negative = bearish.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SocialInsightsComponent;