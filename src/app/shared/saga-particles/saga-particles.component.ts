import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild, viewChildren } from '@angular/core';

// A flat full-screen quad: the image is drawn pixel-for-pixel, only the change between two images is an effect.
const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const FRAG = /* glsl */ `
  uniform sampler2D uA; uniform sampler2D uB; uniform float uT; uniform float uTime;
  uniform vec2 uSA; uniform vec2 uSB;   // per-image cover scale: images keep their own aspect
  varying vec2 vUv;
  vec2 cover(vec2 uv, vec2 s) { return (uv - .5) * s + .5; }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= .5; } return v; }
  void main() {
    if (uT <= 0.) { gl_FragColor = vec4(texture2D(uA, cover(vUv, uSA)).rgb, 1.); return; }   // at rest: the image, untouched
    if (uT >= 1.) { gl_FragColor = vec4(texture2D(uB, cover(vUv, uSB)).rgb, 1.); return; }
    // an ember-burn edge sweeps left to right; behind it is the next image
    float n = fbm(vUv * vec2(4., 2.6) + uTime * .05) * .55 + vUv.x * .45;
    float edge = uT * 1.25 - .12;
    float d = n - edge;
    float glow = smoothstep(.045, 0., abs(d));
    vec2 warp = vec2(0., glow * .006);
    vec3 a = texture2D(uA, cover(vUv + warp, uSA)).rgb, b = texture2D(uB, cover(vUv - warp, uSB)).rgb;
    vec3 c = mix(b, a, smoothstep(-.012, .012, d));
    c += glow * glow * vec3(1., .45, .04) * .9 + smoothstep(.01, 0., abs(d)) * vec3(1., .8, .45) * .8;
    gl_FragColor = vec4(c, 1.);
  }`;

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

@Component({
  selector: 'app-saga-particles',
  standalone: true,
  templateUrl: './saga-particles.component.html',
  styleUrl: './saga-particles.component.scss',
})
export class SagaParticlesComponent {
  // You & Me: only what is public (trailer lines, store copy).
  readonly saga = [
    { tag: 'One player, two souls', title: 'Two souls. One player.', img: 'assets/images/you%26me5.png',
      text: 'A story told in light and shadow. You control both of them, one at a time. Neither gets through alone.' },
    { tag: 'Light & shadow', title: 'Two worlds, mirrored', img: 'assets/images/youme-shot-31.jpg',
      text: 'One world above, its reflection below. What you do in one is felt in the other. Trust your shadow.' },
    { tag: 'Still connected', title: 'Apart, never alone', img: 'assets/images/youme-shot-97.jpg',
      text: 'Levels turn, tilt and fall away beneath you. Every moment matters, until the two of them meet.' },
  ];

  private section = viewChild.required<ElementRef<HTMLElement>>('section');
  private art = viewChild.required<ElementRef<HTMLElement>>('art');
  private caps = viewChildren<ElementRef<HTMLElement>>('cap');
  private ticks = viewChildren<ElementRef<HTMLElement>>('tick');

  constructor() {
    const destroyRef = inject(DestroyRef);
    let cleanup = () => {};
    let dead = false;
    destroyRef.onDestroy(() => { dead = true; cleanup(); });
    afterNextRender(async () => {
      const section = this.section().nativeElement;
      const art = this.art().nativeElement;
      const caps = this.caps().map(c => c.nativeElement);
      const ticks = this.ticks().map(c => c.nativeElement);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      const [THREE, ...imgs] = await Promise.all([import('three'), ...this.saga.map(s => loadImage(s.img))]);
      if (dead) return;

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
      } catch {
        section.classList.add('no-gl');
        return;
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      art.prepend(renderer.domElement);

      const texs = imgs.map(im => {
        const t = new THREE.Texture(im);   // raw sRGB in and out: colours exactly as in the file
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
        t.needsUpdate = true;
        return t;
      });
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, depthTest: false,
        uniforms: { uA: { value: texs[0] }, uB: { value: texs[1] }, uT: { value: 0 }, uTime: { value: 0 },
                    uSA: { value: new THREE.Vector2(1, 1) }, uSB: { value: new THREE.Vector2(1, 1) } },
      });
      const geo = new THREE.PlaneGeometry(2, 2);
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh(geo, mat));
      const camera = new THREE.Camera();

      // cover-fit scale for each image in the current box
      let scales = imgs.map(() => new THREE.Vector2(1, 1));
      const resize = () => {
        renderer.setSize(art.clientWidth, art.clientHeight, false);
        const box = art.clientWidth / Math.max(1, art.clientHeight);
        scales = imgs.map(im => {
          const a = im.naturalWidth / im.naturalHeight;
          return a > box ? new THREE.Vector2(box / a, 1) : new THREE.Vector2(1, a / box);
        });
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(art);

      // Scroll -> stage. Each artwork holds for most of its scroll; the change only runs in a short window between.
      const stageAt = () => {
        const r = section.getBoundingClientRect();
        const raw = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * 2;   // 0..2
        return smooth(.32, .68, raw) + smooth(1.32, 1.68, raw);
      };

      let prog = stageAt(), last = performance.now(), raf = 0, running = false;
      const frame = (t: number) => {
        if (!running) return;
        const dt = Math.min(.05, (t - last) / 1000); last = t;
        const target = stageAt();
        prog += (target - prog) * (reduce ? 1 : 1 - Math.exp(-dt * 3.5));   // eased: a flick of the wheel never jumps
        if (Math.abs(target - prog) < .0005) prog = target;

        const i = Math.min(1, Math.floor(prog));
        mat.uniforms['uA'].value = texs[i];
        mat.uniforms['uB'].value = texs[i + 1];
        mat.uniforms['uSA'].value = scales[i];
        mat.uniforms['uSB'].value = scales[i + 1];
        mat.uniforms['uT'].value = reduce ? Math.round(prog - i) : prog - i;
        mat.uniforms['uTime'].value = t / 1000;
        renderer.render(scene, camera);

        caps.forEach((el, k) => {
          const o = Math.max(0, 1 - Math.abs(prog - k) * 2.2);
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(prog - k) * -28}px)`;
          el.style.visibility = o > 0 ? 'visible' : 'hidden';
        });
        ticks.forEach((el, k) => el.classList.toggle('on', k === Math.round(prog)));
        raf = requestAnimationFrame(frame);
      };

      const io = new IntersectionObserver(([e]) => {
        running = e.isIntersecting;
        if (running) { last = performance.now(); raf = requestAnimationFrame(frame); }
        else cancelAnimationFrame(raf);
      });
      io.observe(section);
      section.classList.add('gl');

      cleanup = () => {
        running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
        geo.dispose(); mat.dispose(); texs.forEach(t => t.dispose()); renderer.dispose(); renderer.domElement.remove();
      };
    });
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const im = new Image();
  im.src = src;
  return im.decode().then(() => im);
}
