import { Component, Injector, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { goTo } from '../shared/go-to';

interface Link { label: string; path: string; fragment?: string; }

@Component({
  selector: 'app-footer-component',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer-component.html',
  styleUrl: './footer-component.scss',
})
export class FooterComponent {
  private router = inject(Router);
  private injector = inject(Injector);

  readonly explore: Link[] = [
    { label: 'Games', path: '/', fragment: 'games' },
    { label: 'Forgotten Realm', path: '/', fragment: 'realm' },
    { label: 'Studio', path: '/about' },
    { label: 'Team', path: '/team' },
    { label: 'Contact', path: '/contact' },
  ];
  readonly social = ['Instagram', 'X', 'YouTube', 'Discord'];
  readonly year = new Date().getFullYear();

  go(l: Link, e: Event) {
    e.preventDefault();
    goTo(this.router, this.injector, l.path, l.fragment);
  }

  top() { scrollTo({ top: 0, behavior: 'smooth' }); }

  /** The giant wordmark lights up in fire wherever the cursor passes. */
  glow(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement, r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }
}
