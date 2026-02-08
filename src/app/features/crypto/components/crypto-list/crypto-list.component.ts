import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CryptoDataService } from '../../../../core/services/crypto-data.service';
import { CryptoCardComponent } from '../crypto-card/crypto-card.component';
import { StatsResult, AlertConfig } from '../../../../shared/models/crypto.model';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-crypto-list',
    standalone: true,
    imports: [CryptoCardComponent, FormsModule], // ✅ Remover DecimalPipe
    templateUrl: './crypto-list.component.html',
    styleUrls: ['./crypto-list.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoListComponent implements OnInit, OnDestroy {
    protected thresholdValue: number = 50000;

    constructor(private cryptoService: CryptoDataService) { }

    // ✅ GETTERS - Acceso reactivo a los signals
    protected get cryptos() {
        return this.cryptoService.filteredPrices;
    }

    protected get stats() {
        return this.cryptoService.stats;
    }

    protected get alertConfig() {
        return this.cryptoService.alertConfig;
    }

    ngOnInit(): void {
        // Inicializar con el valor actual del threshold
        this.thresholdValue = this.alertConfig().threshold;
    }

    protected trackByCryptoId(index: number, crypto: { id: string }): string {
        return crypto.id;
    }

    protected updateThreshold(): void {
        const value = Number(this.thresholdValue);
        if (!isNaN(value) && value > 0) {
            this.cryptoService.updateAlertThreshold(value);
        }
    }

    protected toggleAlert(event: Event): void {
        const checkbox = event.target as HTMLInputElement;
        this.cryptoService.toggleAlert(checkbox.checked);
    }

    protected getVolatilityClass(volatility: number): string {
        if (volatility > 1000) return 'high';
        if (volatility > 500) return 'medium';
        return 'low';
    }

    ngOnDestroy(): void {
        // El servicio maneja su propia limpieza
    }
}