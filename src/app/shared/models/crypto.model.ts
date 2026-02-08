export interface PriceData {
    id: string;
    symbol: string;
    name: string;
    price: number;
    previousPrice: number;
    changePercent: number;
    timestamp: number;
}

export interface StatsResult {
    movingAverage: number;
    volatility: number;
}

export interface AlertConfig {
    threshold: number;
    enabled: boolean;
}