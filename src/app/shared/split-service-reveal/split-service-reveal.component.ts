import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

@Component({
  selector: 'app-split-service-reveal',
  standalone: true,
  templateUrl: './split-service-reveal.component.html',
  styleUrls: ['./split-service-reveal.component.scss']
})
export class SplitServiceRevealComponent {
  private section = viewChild.required<ElementRef<HTMLElement>>('section');

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Browsers with scroll-driven animations do it all in CSS. Others get a one-time
    // timed reveal when the section comes into view.
    afterNextRender(() => {
      if (CSS.supports('animation-timeline: view()')) return;
      const el = this.section().nativeElement;
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { el.classList.add('open'); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(el);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
