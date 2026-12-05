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
  // Stills come from the You & Me trailer; captions are the trailer's own lines.
  readonly shots = [
    { src: 'assets/images/youme-shot-12.jpg', cap: 'Two worlds. One connection.' },
    { src: 'assets/images/youme-shot-31.jpg', cap: 'Every moment matters.' },
    { src: 'assets/images/youme-shot-72.jpg', cap: 'The world turns.' },
    { src: 'assets/images/youme-shot-97.jpg', cap: 'Still apart. Still connected.' },
  ];

  readonly pillars = [
    { title: 'One player, two souls', text: 'Control both characters, one at a time. Neither gets through alone.' },
    { title: 'Light and shadow', text: 'Two mirrored worlds, one above the other. Trust your shadow.' },
    { title: 'Question gravity', text: 'Levels turn, tilt and fall away beneath you. Find a way through.' },
  ];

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
