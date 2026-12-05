import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild, viewChildren } from '@angular/core';

const VERT = /* glsl */ `
  attribute vec3 aA; attribute vec3 aB; attribute vec3 aC;
  attribute float aRand; attribute vec3 aColor;
  uniform float uProg; uniform float uTime; uniform float uSize; uniform float uPR;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    // each particle starts its morph a little later than the last: an organic sweep, not a snap
    float d = aRand * 0.35;
    float t1 = smoothstep(0.0 + d, 0.65 + d, uProg);
    float t2 = smoothstep(1.0 + d, 1.65 + d, uProg);
    vec3 p = mix(mix(aA, aB, t1), aC, t2);
    float mid = sin(t1 * 3.14159) + sin(t2 * 3.14159);   // extra drift mid-morph
    p += vec3(sin(uTime * .6 + aRand * 40.), cos(uTime * .5 + aRand * 30.), sin(uTime * .4 + aRand * 20.)) * (.02 + .28 * mid);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPR * (.55 + aRand * .9) / -mv.z;
    vColor = aColor;
    vAlpha = .55 + .35 * sin(uTime * 2. + aRand * 50.);
  }`;

const FRAG = /* glsl */ `
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float a = smoothstep(.5, .0, length(gl_PointCoord - .5));
    gl_FragColor = vec4(vColor, a * vAlpha);
  }`;

@Component({
  selector: 'app-particle-worlds',
  standalone: true,
  templateUrl: './particle-worlds.component.html',
  styleUrl: './particle-worlds.component.scss',
})
export class ParticleWorldsComponent {
  readonly stages = [
    { kicker: 'How we build · 01', line: 'Every world', em: 'begins as dust.' },
    { kicker: 'How we build · 02', line: 'Then it', em: 'takes shape.' },
    { kicker: 'How we build · 03', line: 'And it carries', em: 'our name.' },
  ];

  private section = viewChild.required<ElementRef<HTMLElement>>('section');
  private stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private caps = viewChildren<ElementRef<HTMLElement>>('cap');

  constructor() {
    const destroyRef = inject(DestroyRef);
    let cleanup = () => {};
    destroyRef.onDestroy(() => cleanup());
    afterNextRender(async () => {
      const section = this.section().nativeElement;
      const host = this.stage().nativeElement;
      const caps = this.caps().map(c => c.nativeElement);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      // three.js only downloads when this section exists on the page, keeping the main bundle small
      const THREE = await import('three');
      await document.fonts.load('400 200px "Tenor Sans"').catch(() => {});

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
      } catch {
        section.classList.add('no-gl');   // captions still show; no canvas
        return;
      }
      const pr = Math.min(devicePixelRatio, 1.5);
      renderer.setPixelRatio(pr);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
      camera.position.set(0, 0, 8);

      const N = innerWidth < 768 ? 9000 : 18000;
      const A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3);
      const rand = new Float32Array(N), col = new Float32Array(N * 3);
      const palette = [new THREE.Color('#f79009'), new THREE.Color('#ecc642'), new THREE.Color('#af4913'), new THREE.Color('#fff1d6')];

      const textPts = sampleText('LIMAT');
      for (let i = 0; i < N; i++) {
        const k = i * 3;
        // A: a three-armed spiral galaxy
        const arm = (i % 3) * (Math.PI * 2 / 3), r = Math.pow(Math.random(), .7) * 4.6;
        const ang = arm + r * 1.1 + (Math.random() - .5) * .5;
        A[k] = Math.cos(ang) * r + (Math.random() - .5) * .3;
        A[k + 1] = (Math.random() - .5) * .35 * (1.2 - r / 4.6);
        A[k + 2] = Math.sin(ang) * r + (Math.random() - .5) * .3;
        // B: a planet (fibonacci sphere) with a tilted ring
        if (i % 4 === 0) {
          const ra = Math.random() * Math.PI * 2, rr = 3 + Math.random() * .7;
          const x = Math.cos(ra) * rr, z = Math.sin(ra) * rr;
          B[k] = x; B[k + 1] = z * .32 + (Math.random() - .5) * .04; B[k + 2] = z * .95;
        } else {
          const t = i / N, phi = Math.acos(1 - 2 * t), th = Math.PI * (1 + Math.sqrt(5)) * i;
          const s = 2.1 + (Math.random() - .5) * .06;
          B[k] = Math.sin(phi) * Math.cos(th) * s; B[k + 1] = Math.cos(phi) * s; B[k + 2] = Math.sin(phi) * Math.sin(th) * s;
        }
        // C: the word, sampled from rendered text
        const p = textPts[(Math.random() * textPts.length) | 0];
        C[k] = p[0]; C[k + 1] = p[1]; C[k + 2] = (Math.random() - .5) * .15;

        rand[i] = Math.random();
        const c = palette[Math.random() < .08 ? 3 : (Math.random() * 3) | 0];
        col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(A, 3));   // bounds only; the shader picks the real position
      geo.setAttribute('aA', new THREE.BufferAttribute(A, 3));
      geo.setAttribute('aB', new THREE.BufferAttribute(B, 3));
      geo.setAttribute('aC', new THREE.BufferAttribute(C, 3));
      geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uProg: { value: 0 }, uTime: { value: 0 }, uSize: { value: 30 }, uPR: { value: pr } },
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      const group = new THREE.Group();
      group.add(points);
      scene.add(group);

      const resize = () => {
        const w = host.clientWidth, h = host.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        group.scale.setScalar(Math.min(1, camera.aspect / 1.45));   // keep the word inside narrow screens
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(host);

      const mouse = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; };
      addEventListener('pointermove', onMove, { passive: true });

      let prog = 0, spin = 0, last = performance.now(), raf = 0, running = false;
      const frame = (t: number) => {
        if (!running) return;
        const dt = Math.min(.05, (t - last) / 1000); last = t;
        const r = section.getBoundingClientRect();
        const target = Math.min(2, Math.max(0, -r.top / (r.height - innerHeight) * 2.2 - .1));
        prog += (target - prog) * (reduce ? 1 : 1 - Math.exp(-dt * 5));   // eased, so scrolling never jerks it

        const t3 = Math.min(1, Math.max(0, prog - 1));
        spin += dt * .18 * (1 - t3);
        // as the word forms, settle the spin on the nearest full turn so it faces the camera
        spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 - spin) * t3 * .08;
        group.rotation.y = (reduce ? 0 : spin) + mouse.x * .25;
        group.rotation.x += ((.35 * (1 - Math.min(1, prog)) + mouse.y * .15) - group.rotation.x) * .05;

        mat.uniforms['uProg'].value = prog;
        if (!reduce) mat.uniforms['uTime'].value = t / 1000;
        renderer.render(scene, camera);

        caps.forEach((el, i) => {
          const o = Math.max(0, 1 - Math.abs(prog - i) * 2.2);
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(prog - i) * -30}px)`;
        });
        raf = requestAnimationFrame(frame);
      };

      const io = new IntersectionObserver(([e]) => {
        running = e.isIntersecting;
        if (running) { last = performance.now(); raf = requestAnimationFrame(frame); }
        else cancelAnimationFrame(raf);
      });
      io.observe(section);

      cleanup = () => {
        running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
        removeEventListener('pointermove', onMove);
        geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    });
  }
}

/** Points covering the glyphs of `word`, centred, in world units about 7 wide. */
function sampleText(word: string): [number, number][] {
  const w = 1400, h = 320, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 250px "Tenor Sans", sans-serif';
  g.fillText(word, w / 2, h / 2 + 10);
  const data = g.getImageData(0, 0, w, h).data, pts: [number, number][] = [], scale = 7 / w;
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
    if (data[(y * w + x) * 4 + 3] > 128) pts.push([(x - w / 2) * scale, -(y - h / 2) * scale]);
  }
  return pts.length ? pts : [[0, 0]];
}
