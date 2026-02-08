/// <reference lib="webworker" />

import { PriceData, StatsResult } from '../../shared/models/crypto.model';

addEventListener('message', ({ data }) => {
    const prices: number[] = data;

    const result: StatsResult = calculateStats(prices);

    postMessage(result);
});

function calculateStats(prices: number[]): StatsResult {
    // Calcular promedio móvil (últimos 10 precios)
    const movingAverage = prices.slice(-10).reduce((sum, price) => sum + price, 0) / Math.min(prices.length, 10);

    // Calcular volatilidad (desviación estándar)
    const mean = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const squaredDifferences = prices.map(price => Math.pow(price - mean, 2));
    const variance = squaredDifferences.reduce((sum, val) => sum + val, 0) / prices.length;
    const volatility = Math.sqrt(variance);

    return {
        movingAverage,
        volatility
    };
}