import { AfterViewInit, Component, OnInit, signal, OnDestroy, inject, HostListener } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header-component/header-component';
import { FooterComponent } from './footer-component/footer-component';
import { TerminalAssistant } from './terminal-assistant/terminal-assistant';
import { ViewportScroller } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, RouterOutlet, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  protected readonly title = signal('lg-website');
  showGate = signal<boolean>(true);
  private animationFrameId?: number;
  private particleIntervalId?: any;
  private loaderIntervalId?: any;
  private router = inject(Router);
  private viewportScroller = inject(ViewportScroller);

  // Ancient Cursor State
  cursorTransform: string = 'translate(-50%, -50%)';

  ngOnInit() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.viewportScroller.scrollToPosition([0, 0]); 
      }
    });
    this.startLoadingSequence();
  }

  // Implementation of Ancient Cursor tracking via HostListener
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
    // Direct transform for the main container for immediate response
    this.cursorTransform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  }

  ngOnDestroy() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.particleIntervalId) clearInterval(this.particleIntervalId);
    if (this.loaderIntervalId) cancelAnimationFrame(this.loaderIntervalId);
    document.removeEventListener('mouseover', this.handleHover);
    document.removeEventListener('mouseout', this.handleHover);
  }

  // Loader data: Brahmi -> Tamil, word by word, as loading progresses.
  readonly words = [['𑀬𑀸𑀢𑀼𑀫𑁆', 'யாதும்'], ['𑀊𑀭𑁂', 'ஊரே'], ['𑀬𑀸𑀯𑀭𑀼𑀫𑁆', 'யாவரும்'], ['𑀓𑁂𑀮𑀺𑀭𑁆', 'கேளிர்']];
  readonly embers = Array.from({ length: 18 }, () => ({ x: Math.random() * 100, d: -Math.random() * 6, t: 5 + Math.random() * 5, s: .5 + Math.random() }));

  /** Progress follows the real load (page + fonts), eased, with a short minimum so the moment can land. */
  private startLoadingSequence() {
    const t0 = performance.now(), MIN = 2200, MAX = 7000;
    let loaded = false, prog = 0, last = t0, done = false;
    const ready = () => Promise.all([
      document.readyState === 'complete' ? null : new Promise(r => addEventListener('load', r, { once: true })),
      document.fonts?.ready,
    ]);
    ready().then(() => loaded = true);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dust: ReturnType<typeof startDust> | null = null;
    const tick = (t: number) => {
      const gate = document.querySelector('.gate-intro') as HTMLElement | null;
      if (!gate) { this.loaderIntervalId = requestAnimationFrame(tick); return; }
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      dust ??= startDust(gate.querySelector('canvas.dust')!, reduce);
      const el = t - t0;
      // creep toward 90 while waiting, then run to 100 once everything is in
      const target = (loaded && el > MIN) || el > MAX ? 100 : Math.min(90, el / MIN * 85);
      prog += (target - prog) * (1 - Math.exp(-dt * 4));
      if (target === 100 && prog > 99.6) prog = 100;
      this.updateLoaderUI(gate, prog);
      dust.progress = prog / 100;
      if (prog === 100 && !done) { done = true; dust.burst(); this.completeLoading(gate, reduce); return; }
      this.loaderIntervalId = requestAnimationFrame(tick);
    };
    this.loaderIntervalId = requestAnimationFrame(tick);
  }

  private updateLoaderUI(gate: HTMLElement, p: number) {
    gate.setAttribute('aria-valuenow', String(Math.round(p)));
    gate.querySelectorAll('.word').forEach((w, i) => w.classList.toggle('lit', p >= 22 + i * 22));
    const num = gate.querySelector('.num') as HTMLElement | null;
    if (num) num.textContent = String(Math.round(p)).padStart(3, '0');
  }

  private completeLoading(gate: HTMLElement, reduce: boolean) {
    gate.classList.add('done');                     // the word flares, the dust bursts past the viewer, the screen parts
    setTimeout(() => this.showGate.set(false), reduce ? 500 : 2400);
  }

  private mouseX = 0;
  private mouseY = 0;

  private handleHover = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const interactive = target.closest('a, button, [role="button"], select, input, textarea, .interactive');
    const cursor = document.querySelector('.custom-cursor');
    const glow = document.querySelector('.cursor-glow');
    
    // Logic for "Ancient" cursor expansion on interactive elements
    if (e.type === 'mouseover' && interactive) {
      cursor?.classList.add('hover');
      glow?.classList.add('hover');
    } else if (e.type === 'mouseout') {
      cursor?.classList.remove('hover');
      glow?.classList.remove('hover');
    }
  };

  ngAfterViewInit() {
    const cursor = document.querySelector('.custom-cursor') as HTMLElement;
    const core = document.querySelector('.cursor-core') as HTMLElement;
    const glow = document.querySelector('.cursor-glow') as HTMLElement;
    const grid = document.querySelector('.background-grid') as HTMLElement;
    const particlesContainer = document.querySelector('.data-particles') as HTMLElement;

    if (!cursor || !core || !glow) return;

    let lastX = 0, lastY = 0;
    let cursorX = 0, cursorY = 0;
    let glowX = 0, glowY = 0;
    let velocity = 0, angle = 0;

    document.addEventListener('mouseover', this.handleHover);
    document.addEventListener('mouseout', this.handleHover);

    const createParticle = () => {
      if (particlesContainer.children.length > 20) return;
      const p = document.createElement('div');
      p.className = 'particle';
      p.innerText = Math.random() > 0.5 ? (Math.random() > 0.5 ? '0' : '1') : Math.floor(Math.random() * 16).toString(16).toUpperCase();
      p.style.left = `${Math.random() * 100}vw`;
      p.style.animationDuration = `${Math.random() * 2 + 3}s`;
      p.style.opacity = `${Math.random() * 0.2}`;
      particlesContainer.appendChild(p);
      setTimeout(() => p.remove(), 5000);
    };

    this.particleIntervalId = setInterval(createParticle, 800);

    const animate = () => {
      const dx = this.mouseX - lastX;
      const dy = this.mouseY - lastY;
      const instantVelocity = Math.sqrt(dx * dx + dy * dy);
      velocity += (instantVelocity - velocity) * 0.15;
      
      if (instantVelocity > 0) {
        angle = Math.atan2(dy, dx) * 180 / Math.PI;
      }

      lastX = this.mouseX;
      lastY = this.mouseY;

      // Smooth interpolation for the Ancient "Follower" effect
      cursorX += (this.mouseX - cursorX) * 0.25;
      cursorY += (this.mouseY - cursorY) * 0.25;
      glowX += (this.mouseX - glowX) * 0.12;
      glowY += (this.mouseY - glowY) * 0.12;

      const stretch = 1 + Math.min(velocity / 120, 1.2);
      
      // Applying transforms for the Ring, Core, and Glow separately
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
      core.style.transform = `scale(${stretch}, ${1/stretch})`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;

      if (grid) {
        const moveX = (this.mouseX / window.innerWidth - 0.5) * 15;
        const moveY = (this.mouseY / window.innerHeight - 0.5) * 15;
        grid.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
      }

      this.animationFrameId = requestAnimationFrame(animate);
    };

    animate();
  }
}

/**
 * Loader dust: particles swirl in 3D and, as `progress` rises, settle grain by grain into the LIMAT mark.
 * `burst()` throws them past the camera. Plain 2D canvas, so the loader needs no extra download.
 */
function startDust(canvas: HTMLCanvasElement, reduce: boolean) {
  const ctx = canvas.getContext('2d')!;
  const small = innerWidth < 768;
  const N = small ? 2200 : 4200, F = 700;   // particle count, focal length
  const pal = ['#f79009', '#ecc642', '#af4913', '#fff1d6'];
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
  };
  resize(); addEventListener('resize', resize);

  const ps = Array.from({ length: N }, (_, i) => {
    const r = 140 + Math.random() * Math.max(innerWidth, innerHeight) * .6, a = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(a) * r, y: (Math.random() - .5) * 260, z: Math.sin(a) * r,
      tx: 0, ty: 0, order: Math.random(), spin: (.15 + Math.random() * .35) * (i % 2 ? 1 : -1),
      vx: 0, vy: 0, vz: 0, s: .7 + Math.random() * 1.5, c: pal[Math.random() < .07 ? 3 : (Math.random() * 3) | 0],
    };
  });

  // targets: pixels of the word, sampled once the display font is in
  let ready = false;
  const sample = () => {
    const w = Math.min(W * .78, 980), h = w * .3, c = document.createElement('canvas');
    c.width = Math.ceil(w); c.height = Math.ceil(h);
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `400 ${h * .92}px "Tenor Sans", serif`;
    g.fillText('LIMAT', w / 2, h / 2);
    const d = g.getImageData(0, 0, c.width, c.height).data, pts: [number, number][] = [], step = small ? 2 : 3;
    for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step)
      if (d[(y * c.width + x) * 4 + 3] > 128) pts.push([x - w / 2, y - h / 2]);
    ps.forEach((p, i) => { const q = pts[i % pts.length] ?? [0, 0]; p.tx = q[0] + (Math.random() - .5) * 1.5; p.ty = q[1] + (Math.random() - .5) * 1.5; });
    ready = true;
  };
  Promise.race([document.fonts.load('400 100px "Tenor Sans"'), new Promise(r => setTimeout(r, 700))]).then(sample, sample);

  let bursting = 0, last = performance.now(), raf = 0, flare = 0;
  const api = { progress: 0, burst: () => { bursting = performance.now(); } };

  const frame = (t: number) => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const cy = H * .4, cx = W / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const k = 1 - Math.exp(-dt * 5.5);
    const since = bursting ? (t - bursting) / 1000 : 0;
    flare = bursting ? Math.max(0, 1 - Math.abs(since - .45) * 3.5) : 0;   // the finished word flares before it breaks

    for (const p of ps) {
      if (bursting && since > .75) {
        // the word holds a beat, then everything flies outward and toward the viewer
        if (!p.vz) { const d = Math.hypot(p.x, p.y) || 1; p.vx = p.x / d * (200 + Math.random() * 500); p.vy = p.y / d * (200 + Math.random() * 500); p.vz = -(600 + Math.random() * 900); }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz *= 1.02;
      } else if (ready && p.order < api.progress * 1.04) {
        p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; p.z += (0 - p.z) * k;
      } else if (!reduce) {
        // free dust: a slow vortex around the centre
        const a = p.spin * dt, cos = Math.cos(a), sin = Math.sin(a), x = p.x;
        p.x = x * cos - p.z * sin; p.z = x * sin + p.z * cos;
        p.y += Math.sin(t / 900 + p.order * 20) * .15;
      }
      const sc = F / (F + p.z);
      if (sc <= 0 || sc > 30) continue;
      const settled = ready && p.order < api.progress * 1.04 && !bursting;
      const a = bursting && since > .75 ? Math.max(0, 1 - (since - .75) * 1.1) : settled ? 1 : .4;
      ctx.globalAlpha = Math.min(1, a + flare * .6);
      ctx.fillStyle = p.c;
      const sz = Math.min(bursting ? 6 : 3 + flare * 2, p.s * sc * (settled ? 1.5 + flare * .9 : 1));   // no big squares drifting near the lens
      ctx.fillRect(cx + p.x * sc - sz / 2, cy + p.y * sc - sz / 2, sz, sz);
    }
    if (!bursting || since < 2.4) raf = requestAnimationFrame(frame);
    else removeEventListener('resize', resize);
  };
  raf = requestAnimationFrame(frame);
  return api;
}

