import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-realm-intro',
  standalone: true,
  templateUrl: './realm-intro.component.html',
  styleUrl: './realm-intro.component.scss',
})
export class RealmIntroComponent {
  readonly relics = [
    { name: 'Living weapons', note: 'A legacy of combat, carried in every blade.' },
    { name: 'A world shaped by war', note: 'Every battle redraws the land.' },
    { name: 'Sacred lands', note: 'Hidden truths beneath the temples.' },
    { name: 'Ancient Tamil spirit', note: 'A living civilisation, reimagined.' },
  ];
  readonly soon = signal(false);

  private section = viewChild.required<ElementRef<HTMLElement>>('section');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.section().nativeElement;
      // the blade cuts open once, when the section comes into view
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); }
      }, { threshold: .25 });
      io.observe(el);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  /** Cards lean toward the cursor; a light follows it across the surface. */
  tilt(e: PointerEvent) {
    const card = e.currentTarget as HTMLElement, r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
    card.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    card.style.setProperty('--gx', `${x * 100}%`);
    card.style.setProperty('--gy', `${y * 100}%`);
  }

  untilt(e: PointerEvent) {
    const card = e.currentTarget as HTMLElement;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  }
}
