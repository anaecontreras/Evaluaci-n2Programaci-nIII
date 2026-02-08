import { Directive, ElementRef, Input, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';

@Directive({
    selector: '[appHighlightChange]',
    standalone: true
})
export class HighlightChangeDirective implements OnChanges {
    @Input() appHighlightChange: number | null = null; // changePercent
    @Input() appHighlightDuration: number = 800;

    private animationTimeout: ReturnType<typeof setTimeout> | null = null;

    constructor(
        private el: ElementRef,
        private renderer: Renderer2
    ) { }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['appHighlightChange'] && !changes['appHighlightChange'].firstChange) {
            this.handlePriceChange();
        }
    }

    private handlePriceChange(): void {
        if (this.animationTimeout) {
            clearTimeout(this.animationTimeout);
            this.removeHighlight();
        }

        if (this.appHighlightChange === null || this.appHighlightChange === 0) return;

        // Determinar color según si subió o bajó
        const color = this.appHighlightChange > 0 ? '#90EE90' : '#FFB6C1'; // Verde claro / Rosa claro

        // Aplicar color de fondo
        this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', color);
        this.renderer.setStyle(this.el.nativeElement, 'transition', 'backgroundColor 0.1s ease');

        // Remover después de la duración especificada
        this.animationTimeout = setTimeout(() => {
            this.removeHighlight();
            this.animationTimeout = null;
        }, this.appHighlightDuration);
    }

    private removeHighlight(): void {
        this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', '');
        this.renderer.setStyle(this.el.nativeElement, 'transition', '');
    }
}