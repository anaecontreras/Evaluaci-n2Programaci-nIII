import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CryptoListComponent } from './features/crypto/components/crypto-list/crypto-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CryptoListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'crypto-monitor';
}