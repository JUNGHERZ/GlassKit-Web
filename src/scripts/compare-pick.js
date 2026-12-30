/* Vorher und nachher (ComparePick.astro). Der Schieber ist ein echtes input, das Skript
   gibt nur weiter, wo es steht. Bis ihn jemand anfasst, schiebt ihn das Scrollen: Die
   Kante wandert, während die Bühne von unten in die obere Hälfte des Fensters kommt. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
for (const stage of document.querySelectorAll('[data-compare]')) {
  const input = stage.querySelector('input');
  let mine = calm.matches;
  const show = (share) => stage.style.setProperty('--v', share.toFixed(4));
  const follow = () => {
    if (mine) return;
    const { top, bottom, height } = stage.getBoundingClientRect();
    if (bottom < 0 || top > innerHeight) return;
    const way = Math.min(1, Math.max(0, (innerHeight * 0.9 - top - height / 2) / (innerHeight * 0.6)));
    show(0.92 - 0.84 * way);
    input.value = String(Math.round(92 - 84 * way));
  };
  input.addEventListener('pointerdown', () => { mine = true; });
  input.addEventListener('input', () => { mine = true; show(input.value / 100); });
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow);
  follow();
}
