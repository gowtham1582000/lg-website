import { Injector, afterNextRender } from '@angular/core';
import { Router } from '@angular/router';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Navigate to `path`, then to the `fragment` section, waiting out ScrollTrigger refreshes on a fresh page. */
export async function goTo(router: Router, injector: Injector, path: string, fragment?: string) {
  const samePage = router.url.split('#')[0] === path;
  await router.navigateByUrl(path);
  if (fragment) {
    const jump = () => document.getElementById(fragment)?.scrollIntoView({ behavior: samePage ? 'smooth' : 'auto' });
    if (samePage) { jump(); return; }
    // A fresh home page builds ScrollTriggers, and each refresh restores the old scroll (0).
    // Jump once those refreshes go quiet; the fallback covers a page with none.
    afterNextRender(() => {
      let t = setTimeout(done, 800);
      function done() { ScrollTrigger.removeEventListener('refresh', settle); jump(); }
      function settle() { clearTimeout(t); t = setTimeout(done, 150); }
      ScrollTrigger.addEventListener('refresh', settle);
    }, { injector });
  } else {
    scrollTo({ top: 0 });
  }
}
