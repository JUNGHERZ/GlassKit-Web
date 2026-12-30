/* GlassKit Web — Szenen: was CSS nicht allein kann.
   Die Sektionen, die es brauchen, importieren die Datei. Ohne sie steht alles
   in der ruhigen Fassung da. */

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [...document.querySelectorAll('.glw-scene')];

/* ---- Die Kurbel für Browser ohne Scroll-Zeitleiste (Firefox) ---- */
const turns = !CSS.supports('animation-timeline: scroll()') && !calm.matches;
const ways = turns ? [...document.querySelectorAll('.glw-way')] : [];
const share = (v) => Math.min(1, Math.max(0, v));
const onScroll = () => {
  let playing = false;
  for (const scene of scenes) {
    const { top, bottom, height } = scene.getBoundingClientRect();
    if (turns) scene.querySelector('.glw-scene__view').style.setProperty('--p', share(-top / (height - innerHeight)));
    /* Solange eine Geschichte läuft, macht die Leiste Platz. */
    if (top < -8 && bottom > innerHeight * 0.8) playing = true;
  }
  for (const way of ways) { const { top, height } = way.getBoundingClientRect(); way.style.setProperty('--p', share((innerHeight / 2 - top) / height)); }
  root.classList.toggle('glw-playing', playing);
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---- Licht an der Kante: folgt dem Zeiger, sonst der Seite ---- */
{
  let frame = 0, x = innerWidth * 0.7, y = 0;
  const shines = [...document.querySelectorAll('.glw-shine')];
  const set = () => {
    frame = 0;
    for (const el of shines) {
      const box = el.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) continue;
      el.style.setProperty('--shine-x', `${Math.round(x - box.left)}px`);
      el.style.setProperty('--shine-y', `${Math.round(y - box.top)}px`);
    }
  };
  const soon = () => { frame ||= requestAnimationFrame(set); };
  const noPointer = matchMedia('(hover: none)');
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { ({ clientX: x, clientY: y } = e); soon(); } }, { passive: true });
  addEventListener('scroll', () => {
    if (noPointer.matches) { x = innerWidth * (0.5 + 0.45 * Math.sin(scrollY / 260)); y = innerHeight * 0.3; }
    soon();
  }, { passive: true });
  soon();
}

/* ---- Tag und Nacht als Welle vom Schalter aus ----
   Vor dem Klick-Handler in site.js, der sonst ohne Übergang umschaltet. */
document.addEventListener('click', (e) => {
  const button = e.target.closest?.('.glass-theme-toggle');
  if (!button || !document.startViewTransition || calm.matches) return;
  e.stopImmediatePropagation();
  const box = button.getBoundingClientRect(), next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.style.setProperty('--wave-x', `${box.left + box.width / 2}px`);
  root.style.setProperty('--wave-y', `${box.top + box.height / 2}px`);
  /* Das Foto der anderen Tageszeit ist noch nicht geladen. Erst holen, dann wechseln. */
  const photos = [...document.querySelectorAll(`.glw-ground__${next === 'dark' ? 'night' : 'day'}`)].filter((img) => {
    const at = img.parentElement.getBoundingClientRect();
    return at.bottom > 0 && at.top < innerHeight;
  });
  const ready = Promise.all(photos.map((img) => { img.loading = 'eager'; return img.decode().catch(() => {}); }));
  Promise.race([ready, new Promise((go) => { setTimeout(go, 500); })]).then(() => {
    root.classList.add('glw-wave');
    document.startViewTransition(() => { root.dataset.theme = next; }).finished.finally(() => root.classList.remove('glw-wave'));
  });
}, true);
