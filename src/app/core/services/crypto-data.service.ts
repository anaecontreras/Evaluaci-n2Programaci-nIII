import { Injectable, signal, WritableSignal, computed } from '@angular/core';
import { PriceData, AlertConfig, StatsResult } from '../../shared/models/crypto.model';
import { Subject, interval, takeUntil } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CryptoDataService {
    // Estado base con Signals
    private rawPricesInternal: WritableSignal<PriceData[]> = signal([]);
    readonly rawPrices = this.rawPricesInternal.asReadonly();

    // Alert configuration
    private alertConfigInternal: WritableSignal<AlertConfig> = signal({
        threshold: 50000,
        enabled: false
    });
    readonly alertConfig = this.alertConfigInternal.asReadonly();

    // Datos computados
    readonly filteredPrices = computed(() => {
        const prices = this.rawPrices();
        const config = this.alertConfig();

        if (!config.enabled) return prices;

        return prices.filter(price => price.price > config.threshold);
    });

    readonly stats = signal<StatsResult | null>(null);

    // Web Worker
    private worker: Worker | null = null;
    private destroy$ = new Subject<void>();

    constructor() {
        this.initializeWorker();
        this.startPriceFeed();
    }

    private initializeWorker(): void {
        if (typeof Worker !== 'undefined') {
            this.worker = new Worker(new URL('../workers/stats.worker', import.meta.url), { type: 'module' });

            this.worker.onmessage = ({ data }) => {
                this.stats.set(data);
            };
        } else {
            console.warn('Web Workers no soportados en este navegador');
        }
    }

    private startPriceFeed(): void {
        // Simular feed de precios cada 200ms
        interval(200)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.generateMockPrices();
                this.calculateStats();
            });
    }

    private generateMockPrices(): void {
        const cryptocurrencies = [
            { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
            { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
            { id: 'solana', symbol: 'SOL', name: 'Solana' },
            { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
            { id: 'ripple', symbol: 'XRP', name: 'Ripple' }
        ];

        const currentPrices = this.rawPrices();
        const newPrices: PriceData[] = cryptocurrencies.map(crypto => {
            const current = currentPrices.find(p => p.id === crypto.id);
            const previousPrice = current?.price || this.getRandomBasePrice(crypto.id);

            // Simular cambio aleatorio (-2% a +2%)
            const changePercent = (Math.random() - 0.5) * 4;
            const price = previousPrice * (1 + changePercent / 100);

            return {
                id: crypto.id,
                symbol: crypto.symbol,
                name: crypto.name,
                price: Number(price.toFixed(2)),
                previousPrice: Number(previousPrice.toFixed(2)),
                changePercent: Number(changePercent.toFixed(2)),
                timestamp: Date.now()
            };
        });

        this.rawPricesInternal.set(newPrices);
    }

    private getRandomBasePrice(cryptoId: string): number {
        const basePrices: { [key: string]: number } = {
            'bitcoin': 50000,
            'ethereum': 3000,
            'solana': 100,
            'cardano': 0.5,
            'ripple': 0.6
        };
        return basePrices[cryptoId] || 1000;
    }

    private calculateStats(): void {
        if (!this.worker) return;

        const prices = this.rawPrices().map(p => p.price);
        this.worker.postMessage(prices);
    }

    updateAlertThreshold(threshold: number): void {
        this.alertConfigInternal.update(config => ({
            ...config,
            threshold
        }));
    }

    toggleAlert(enabled: boolean): void {
        this.alertConfigInternal.update(config => ({
            ...config,
            enabled
        }));
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        this.worker?.terminate();
    }
}