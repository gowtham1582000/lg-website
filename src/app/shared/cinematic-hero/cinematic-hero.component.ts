import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, signal, viewChild } from '@angular/core';

interface Chapter {
  id: string;
  kicker: string;
  lines: string[];      // headline, one entry per line; *word* renders in red
  copy: string;
  cta: 'reel' | 'games' | 'realm';
  ctaLabel: string;
  seconds: number;
}

@Component({
  selector: 'app-cinematic-hero',
  standalone: true,
  templateUrl: './cinematic-hero.component.html',
  styleUrl: './cinematic-hero.component.scss',
})
export class CinematicHeroComponent {
  readonly chapters: Chapter[] = [
    { id: 'youme', kicker: 'You & Me · Mobile · 2026', lines: ['Two souls.', '*One* player.'],
      copy: 'A story told in light and shadow. Control both of them, one at a time.', cta: 'reel', ctaLabel: 'Watch the trailer', seconds: 12 },
    { id: 'daya', kicker: 'Daya Pass · Mobile · Classified', lines: ['Some games', 'you *earn*.'],
      copy: 'We are not telling you anything yet.', cta: 'games', ctaLabel: 'Stay close', seconds: 8 },
    { id: 'realm', kicker: 'The Forgotten Realm · In development', lines: ['Every blade', 'has *memory*.'],
      copy: 'An open world shaped by the spirit of ancient Tamil civilisation.', cta: 'realm', ctaLabel: 'Glimpse the realm', seconds: 8 },
  ];

  cur = signal(0);
  /** first showing waits for the letterbox bars to part */
  first = signal(true);
  inView = signal(true);
  theater = signal(false);

  private hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private bgVideo = viewChild<ElementRef<HTMLVideoElement>>('bgVideo');
  private reel = viewChild<ElementRef<HTMLVideoElement>>('reel');

  constructor() {
    const destroyRef = inject(DestroyRef);

    // The background video only decodes while its chapter is showing and the hero is on screen.
    effect(() => {
      const v = this.bgVideo()?.nativeElement;
      if (!v) return;
      if (this.cur() === 0 && this.inView() && !this.theater()) v.play().catch(() => {});
      else v.pause();
    });
    effect(() => {
      const r = this.reel()?.nativeElement;
      if (r) { r.currentTime = 0; r.play().catch(() => {}); }
    });

    afterNextRender(() => {
      const io = new IntersectionObserver(([e]) => this.inView.set(e.isIntersecting), { threshold: 0.15 });
      io.observe(this.hero().nativeElement);

      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') this.theater.set(false); };
      addEventListener('keydown', onKey);
      destroyRef.onDestroy(() => { io.disconnect(); removeEventListener('keydown', onKey); });
    });
  }

  go(i: number) { this.first.set(false); this.cur.set((i + this.chapters.length) % this.chapters.length); }

  /** the progress bar's CSS animation ending is the chapter timer */
  next(e: AnimationEvent) { if (e.animationName.includes('fill')) this.go(this.cur() + 1); }

  act(c: Chapter, e: Event) {
    e.preventDefault();
    if (c.cta === 'reel') this.theater.set(true);
    else document.getElementById(c.cta)?.scrollIntoView({ behavior: 'smooth' });
  }

  /** "*word*" → [{t:'word', hi:true}] */
  parts(line: string) {
    return line.split(/(\*[^*]+\*)/).filter(Boolean).map(t => t.startsWith('*') ? { t: t.slice(1, -1), hi: true } : { t, hi: false });
  }
}
