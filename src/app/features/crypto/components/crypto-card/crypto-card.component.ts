import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { PriceData } from '../../../../shared/models/crypto.model';
// import { HighlightChangeDirective } from '../../../directives/highlight-change.directive';
import { HighlightChangeDirective } from '../../../../features/crypto/directives/highlight-change.directive';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-crypto-card',
    standalone: true,
    imports: [HighlightChangeDirective, DatePipe],
    templateUrl: './crypto-card.component.html',
    styleUrls: ['./crypto-card.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoCardComponent {
    @Input({ required: true }) crypto!: PriceData;
    @Input() alertThreshold: number = 0;
    @Input() alertEnabled: boolean = false;

    protected get isAboveThreshold(): boolean {
        return this.alertEnabled && this.crypto.price > this.alertThreshold;
    }

    protected get priceChangeClass(): string {
        if (this.crypto.changePercent > 0) return 'price-up';
        if (this.crypto.changePercent < 0) return 'price-down';
        return '';
    }

    protected get displayPrice(): string {
        if (this.crypto.price > 1000) {
            return `$${this.crypto.price.toLocaleString()}`;
        }
        return `$${this.crypto.price.toFixed(4)}`;
    }
}