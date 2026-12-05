import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-top-services',
  standalone: true,
  templateUrl: './top-services.component.html',
  styleUrls: ['./top-services.component.scss']
})
export class TopServicesComponent {
  // You & Me, told through its gameplay. Only what is public: trailer lines and store copy.
  readonly services = [
    {
      title: 'One player, two souls',
      description: 'You control both characters, one at a time. Neither of them gets through alone.',
      image: 'assets/images/youme-shot-12.jpg',
      tags: ['Mobile', 'Single player', '2026'],
    },
    {
      title: 'Light and shadow',
      description: 'Two mirrored worlds, one above the other. What happens in one is felt in the other. Trust your shadow.',
      image: 'assets/images/youme-shot-31.jpg',
      tags: ['Mirrored worlds', 'Light', 'Shadow'],
    },
    {
      title: 'Question gravity',
      description: 'Levels turn, tilt and fall away beneath you. Read the world, time your move, find a way through.',
      image: 'assets/images/youme-shot-72.jpg',
      tags: ['Turning levels', 'Timing', 'Puzzles'],
    },
    {
      title: 'Still apart, still connected',
      description: 'A quiet story of two characters, told in light and shadow. Every moment matters.',
      image: 'assets/images/youme-shot-97.jpg',
      tags: ['Story', 'Atmosphere', 'Connection'],
    },
  ];

  active = signal(0);
}
