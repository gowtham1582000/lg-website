import { Component, DestroyRef, Injector, afterNextRender, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { goTo } from '../shared/go-to';

interface MenuItem { label: string; path: string; fragment?: string; art: string; }

@Component({
  selector: 'app-header-component',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header-component.html',
  styleUrl: './header-component.scss',
})
export class HeaderComponent {
  private router = inject(Router);
  private injector = inject(Injector);

  readonly items: MenuItem[] = [
    { label: 'Games', path: '/', fragment: 'games', art: 'assets/images/you%26me5.png' },
    { label: 'Studio', path: '/about', art: 'assets/images/you%26me3.png' },
    { label: 'Team', path: '/team', art: 'assets/images/hero%20and%20demon%20god%20face%20off%202.png' },
    { label: 'Forgotten Realm', path: '/', fragment: 'realm', art: 'assets/images/hero%20and%20demond%20god%20face%20off.png' },
    { label: 'Contact', path: '/contact', art: 'assets/images/you%26me3.png' },
  ];
  readonly radius = 300;
  readonly step = 360 / this.items.length;

  open = signal(false);
  idx = signal(0);
  /** item under the pointer: previews its art without rotating the drum */
  hover = signal<number | null>(null);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // One step per deliberate flick: trackpads fire dozens of small wheel events per gesture.
      let acc = 0, last = 0;
      const onWheel = (e: WheelEvent) => {
        if (!this.open()) return;
        e.preventDefault();
        const now = performance.now();
        if (now - last < 550) return;
        acc += e.deltaY;
        if (Math.abs(acc) < 40) return;
        this.turn(this.idx() + Math.sign(acc));
        acc = 0; last = now;
      };
      const onKey = (e: KeyboardEvent) => {
        if (!this.open()) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.turn(this.idx() + (e.key === 'ArrowDown' ? 1 : -1));
          this.focusCurrent();
        }
        // buttons and links already act on Enter themselves; handling it here too re-toggles the menu
        if (e.key === 'Enter' && !(e.target as Element).closest('button, a')) this.go(this.items[this.idx()]);
        if (e.key === 'Escape') this.open.set(false);
      };
      addEventListener('wheel', onWheel, { passive: false });
      addEventListener('keydown', onKey);
      destroyRef.onDestroy(() => {
        removeEventListener('wheel', onWheel);
        removeEventListener('keydown', onKey);
      });
    });
  }

  toggle() {
    this.open.set(!this.open());
    // focus the current drum item so arrows/Enter/Tab work straight away
    if (this.open()) setTimeout(() => this.focusCurrent(), 50);
  }

  private focusCurrent() {
    document.querySelectorAll<HTMLElement>('.lm-menu .drum a')[this.idx()]?.focus({ preventScroll: true });
  }

  turn(i: number) {
    const n = this.items.length;
    this.idx.set(((i % n) + n) % n);
  }

  async go(item: MenuItem, e?: Event) {
    e?.preventDefault();
    this.open.set(false);
    await goTo(this.router, this.injector, item.path, item.fragment);
  }
}
