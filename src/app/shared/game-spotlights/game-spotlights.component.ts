import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-game-spotlights',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './game-spotlights.component.html',
  styleUrl: './game-spotlights.component.scss',
})
export class GameSpotlightsComponent {
  // Daya Pass: only what is public. Redacted rows stay redacted until launch.
  readonly dossier = [
    { k: 'Platform', v: 'Mobile' },
    { k: 'Genre', v: null, w: 11 },
    { k: 'Players', v: null, w: 4 },
    { k: 'Status', v: 'In development' },
    { k: 'Release', v: null, w: 8 },
  ];
  bars(n: number) { return '█'.repeat(n); }
}
