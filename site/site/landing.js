// The start page of GlassKit Web: the show, the three looks, the workbench and
// the prompt. What stands in the windows is the demo itself, in frames. It lies
// on the same server, so this file can set its light, scroll it and let its
// sections fall into place; the demo knows nothing of it.
import { L, escape, icon, isGerman } from './site.js';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');
const upright = matchMedia('(max-width: 960px), (max-aspect-ratio: 1/1)');
const DEMO = new URL('../demo/', import.meta.url).href;
const bound = v => Math.min(1, Math.max(0, v));
const between = (t, from, to) => bound((t - from) / (to - from));
const soft = k => k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;
const dayOrNight = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');

/* ---------- What loads when ---------- */
// A page that loads in a frame holds up everything else, and whoever scrolls just then feels
// it. So they come one at a time, each while nothing moves. Only what one is about to see
// does not wait for that.
const waiting = [];
let moved = 0, clock = 0;                                         // when something last moved, and the next look at the list
addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
const inView = el => { const { top, bottom } = el.getBoundingClientRect(); return top < innerHeight && bottom > 0; };
async function pace() {
  const due = waiting.findIndex(one => one.due()), next = due >= 0 ? due : performance.now() - moved > 400 ? 0 : -1;
  if (next >= 0) {
    const [{ load, done }] = waiting.splice(next, 1), loaded = Promise.resolve(load());
    loaded.then(done);
    // On a slow line the next one does not wait until this one is there.
    await Promise.race([loaded, new Promise(enough => { setTimeout(enough, due >= 0 ? 250 : 1500); })]);
  }
  clock = waiting.length ? setTimeout(pace, 80) : 0;
}
/** Loads something while nothing moves, at the latest when it is due. */
const inPeace = (load, due) => new Promise(done => { waiting.push({ load, due, done }); clock ||= setTimeout(pace); });

// What the pages in the frames wear. A cut: nothing in them glides over from what was before.
// And in a page this file scrolls it also turns the stages, see `to`.
const CUT = '.is-cut,.is-cut *,.is-cut ::before,.is-cut ::after,.is-leaping .glw-header a,.is-leaping .glw-header::before{transition:none!important}';
const BY_HAND = '@media (prefers-reduced-motion:no-preference){.glw-scene__view{animation:none!important;--p:var(--hand,0)!important}}.glass-menu.glw-looks{display:none}';

/** The demo in a frame: its light, its audience, its brand, its place. */
class Frame {
  constructor(el, src, dress = '') {
    Object.assign(this, { el, now: {}, y: -1 });
    let worn = null, tries = 750;
    const put = () => {
      const doc = el.contentDocument;
      if (!doc?.head || doc.URL === 'about:blank') return false;
      if (worn !== doc) { worn = doc; doc.head.append(Object.assign(doc.createElement('style'), { textContent: `html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar{display:none}${CUT}${dress}` })); }
      return true;
    };
    this.ready = new Promise(done => {
      const look = () => { if (put() && el.contentDocument.readyState === 'complete') { this.now = {}; this.y = -1; done(this); } };
      el.addEventListener('load', look);
      if (src) el.src = src;
      // The dress goes on as soon as the page has a head, long before it is there: what the
      // dress hides is then never laid out, and that is more than half of the work.
      const early = () => { if (!put() && tries--) setTimeout(early, 4); };
      early(); look();
    });
  }
  get doc() { return this.el.contentDocument; }
  /** A cut, as in a film: what is new stands there at once. */
  cut(change, kind = 'is-cut') {
    const { documentElement: html } = this.doc;
    html.classList.add(kind); change(html); void html.offsetHeight; html.classList.remove(kind);
  }
  /** Only what has changed: every one of these paints the whole page anew. */
  set(state) {
    const fresh = Object.keys(state).filter(name => this.now[name] !== state[name]);
    if (!fresh.length) return;
    Object.assign(this.now, state);
    this.cut(html => {
      for (const name of fresh) {
        const value = state[name];
        if (name === 'theme') html.dataset.theme = value;
        if (name === 'audience') { html.dataset.audience = value; for (const b of this.doc.querySelectorAll('[data-audience-btn]')) b.setAttribute('aria-pressed', String(b.dataset.audienceBtn === value)); }
        if (name === 'brand') { const colors = value ? { '--gl-color-primary': value[0], '--gl-color-primary-dark': value[1] } : { '--gl-color-primary': '', '--gl-color-primary-dark': '' }; for (const [token, color] of Object.entries(colors)) html.style.setProperty(token, color); }
      }
    });
  }
  /**
   * Goes to a place, and turns the stages there. The browser would do that too, but it has read its
   * scroll timelines before it calls us: after a leap a stage would stand there for one picture as it
   * was at the old place. The bar at the top hears of a leap from here as well, not a picture later.
   */
  to(y) {
    const at = Math.round(y), { contentWindow: page } = this.el, leap = Math.abs(at - this.y) > page.innerHeight;
    if (at === this.y) return;
    this.y = at; moved = performance.now();
    const go = () => {
      page.scrollTo({ top: at, behavior: 'instant' });
      for (const scene of this.doc.querySelectorAll('.glw-scene')) scene.style.setProperty('--hand', bound((at - scene.offsetTop) / (scene.offsetHeight - page.innerHeight)).toFixed(4));
    };
    if (leap) this.cut(() => { go(); page.dispatchEvent(new Event('scroll')); }, 'is-leaping'); else go();
  }
}

/* ---------- The show ---------- */
{
  const show = $('show'), stage = show.querySelector('.show__stage'), win = $('window'), view = win.querySelector('.window__view');
  const tell = show.querySelector('.tell'), editor = show.querySelector('.editor');
  const VIOLET = ['#a78bfa', '#6a3dc8'];
  // How much way the finger has for each stretch: up to which beat, and how many
  // heights of the window. The page in the frame must not run away from the finger,
  // so the story with its five acts gets the most. tests/site.spec.ts keeps watch.
  const PACE = [[1.04, .6], [1.5, .32], [1.95, .65], [2.14, .4], [2.6, .32], [2.98, 2.1], [3.12, .42], [3.56, .32], [3.99, .65], [4.12, .5], [4.55, .32], [5, .35], [5.5, .45], [6, .25], [9, 2.02], [10, .95], [11.3, .85]];
  const WAY = PACE.reduce((sum, [, way]) => sum + way, 0);
  const beatAt = p => { let from = 0, left = p * WAY; for (const [to, way] of PACE) { if (left <= way) return mix(from, to, left / way); left -= way; from = to; } return from; };
  const placeOf = t => { let from = 0, sum = 0; for (const [to, way] of PACE) { if (t <= to) return (sum + way * (t - from) / (to - from)) / WAY; sum += way; from = to; } return 1; };
  const FALLS = [[1.04, 1.5], [2.14, 2.6], [3.12, 3.55], [4.12, 4.55]];         // when each section falls
  // A section on its way is a sheet of its own: with the wall it will lie on, and a shade under it.
  const DRESS = `${BY_HAND}.glw-header{transition:none!important}
    main>:not(.glw-wall,.glw-rise,.glw-acts,.glw-pick,.glw-last){display:none}
    main>section.is-waiting{visibility:hidden}
    .is-alone main>section:not(.glw-rise){display:none}
    main>section.is-falling{position:relative;z-index:6;isolation:isolate;translate:0 calc((1 - var(--k))*-112vh);rotate:calc((1 - var(--k))*-2.6deg);transform-origin:50% 40vh}
    main>section.is-falling::after{content:'';position:absolute;inset:0 0 auto;z-index:-2;height:100vh;box-shadow:0 60px 130px rgba(24,16,8,calc(.55*(1 - var(--k))))}
    main>section.is-falling:not(.glw-on-photo)::before{content:'';position:absolute;inset:0 0 auto;z-index:-1;height:100vh;background:var(--sheet) center/cover}`;
  const base = new Frame($('page-a'), '', DRESS);
  let other = null, foreign = null, geo = null, plan = null, frame = 0, lens = null;

  const progress = () => bound(-show.getBoundingClientRect().top / (show.offsetHeight - innerHeight));

  // The window in its three sizes: beside the code, alone on the stage, and as the other kind of device at the end.
  function fit() {
    const W = innerWidth, H = stage.clientHeight, phone = narrow.matches, below = phone ? 132 : 140, BAR = 42;
    const wide = () => { const w = Math.min(1280, W - (phone ? 28 : 72)), h = phone ? w * .62 : Math.min(H - below - 34 - BAR, w * .62); return { iw: 1280, ih: h / (w / 1280), s: w / 1280, f: 0 }; };
    const pocket = tall => { const s = Math.min((W - 58) / 390, (H - below - 46) / tall, 1); return { iw: 390, ih: tall, s, f: 1 }; };
    const tablet = () => { const s = Math.min((W - 60) / 834, (H - below - 34 - BAR) / 1000); return { iw: 834, ih: 1000, s, f: 0 }; };
    const own = phone ? pocket(780) : upright.matches ? tablet() : wide(), last = phone ? wide() : pocket(800);
    const outer = { w: own.iw * own.s + own.f * 22, h: own.ih * own.s + (1 - own.f) * BAR + own.f * 22 };
    let side;
    if (upright.matches) {
      const top = 14, room = H - 62 - tell.offsetHeight - 18 - top, size = Math.min(1, room / outer.h, (W - 32) / outer.w);
      side = { x: 0, y: top + room / 2 - H / 2, size };
    } else {
      const from = tell.offsetLeft + tell.offsetWidth + 36, to = Math.min(W - 28, W / 2 + 760), size = Math.min((to - from) / outer.w, (H - 110) / outer.h);
      side = { x: (from + to) / 2 - W / 2, y: -10, size };
    }
    geo = { own, last, side, alone: { x: 0, y: -(below - 26) / 2 + 6, size: 1 } };
    measure();
  }

  // Three times the page changes its place, and each time under cover: a pane of glass
  // with the next picture has passed over it. To scroll there would be a wild ride.
  const BACK = 5.42, UNDER = 7.55, HOME = 9.98;

  // Where the sections lie in the page of the frame, and with it the way it scrolls:
  // beat, place, and a 1 where it moves evenly, as the acts of a story should.
  function measure() {
    plan = null;
    const { doc } = base;
    if (!doc?.querySelector('main > .glw-last') || !geo) return;
    doc.documentElement.classList.remove('is-alone');
    for (const [name, value] of [['--iw', geo.own.iw], ['--ih', geo.own.ih]]) win.style.setProperty(name, value);
    const sections = ['.glw-rise', '.glw-acts', '.glw-pick', '.glw-last'].map(name => doc.querySelector(`main > ${name}`)), h = geo.own.ih;
    const [hero, acts, pick, last] = sections.map(el => ({ top: el.offsetTop, len: el.offsetHeight - h, height: el.offsetHeight }));
    const wall = doc.querySelector('.glw-wall img:not([hidden])');
    for (const el of sections) el.style.setProperty('--sheet', `url(${doc.querySelector(`.glw-wall .glw-ground__${dayOrNight() === 'dark' ? 'night' : 'day'}`)?.src ?? wall?.src ?? ''})`);
    const cards = Math.min(pick.top + pick.height - h, pick.top + (narrow.matches ? 330 : 178)), end = last.top + (last.height - h) / 2;
    plan = { sections, cards, track: [[0, 0], [1.5, 0], [1.95, hero.len, 1], [2.13, acts.top], [2.6, acts.top], [2.98, acts.top + acts.len, 1], [3.12, pick.top], [3.56, pick.top], [3.72, cards], [3.99, cards], [4.12, end], [BACK, end], [BACK, 0], [UNDER, 0], [UNDER, cards], [HOME, cards], [HOME, 0], [99, 0]] };
    if (other?.doc?.querySelector('.glw-pick')) other.cards = other.doc.querySelector('.glw-pick').offsetTop + cards - pick.top;
  }
  const along = (track, t) => { const i = track.findIndex(([at]) => at > t), [t0, y0] = track[i - 1], [t1, y1, even] = track[i], k = between(t, t0, t1); return mix(y0, y1, even ? k : soft(k)); };

  function draw() {
    frame = 0;
    if (calm.matches) { base.doc?.body && base.set({ theme: dayOrNight() }); document.body.classList.remove('is-showing'); stage.style.removeProperty('--t'); return; }
    const box = show.getBoundingClientRect();
    document.body.classList.toggle('is-showing', box.top < 90 && box.bottom > innerHeight * .75);
    if (!geo || box.bottom < -400 || box.top > innerHeight * 1.5) return;
    const t = beatAt(progress());
    stage.style.setProperty('--t', t.toFixed(4));
    // The window
    const open = soft(between(t, 5, 5.5)), shrink = soft(between(t, 10.06, 10.66)), { own, last, side, alone } = geo;
    const at = { x: mix(side.x, alone.x, open), y: mix(side.y, alone.y, open), size: mix(side.size, 1, open) };
    const iw = mix(own.iw, last.iw, shrink), ih = mix(own.ih, last.ih, shrink), s = mix(own.s, last.s, shrink), f = mix(own.f, last.f, shrink);
    for (const [name, value] of [['--shift-x', `${at.x}px`], ['--shift-y', `${at.y}px`], ['--size', at.size.toFixed(4)], ['--iw', iw.toFixed(1)], ['--ih', ih.toFixed(1)], ['--s', s.toFixed(4)], ['--f', f.toFixed(3)], ['--w', `${(iw * s).toFixed(1)}px`], ['--h', `${(ih * s).toFixed(1)}px`]]) win.style.setProperty(name, value);
    thread(t);
    if (!plan) return;

    // The page in it
    const day = dayOrNight(), night = day === 'dark' ? 'light' : 'dark';
    base.set({ theme: t >= 9.72 ? night : day, brand: t >= 8.84 ? VIOLET : null, audience: 'b2c' });
    plan.sections.forEach((el, i) => {
      const k = between(t, ...FALLS[i]);
      el.classList.toggle('is-waiting', !k);
      el.classList.toggle('is-falling', k > 0 && k < 1);
      if (k > 0 && k < 1) el.style.setProperty('--k', soft(k).toFixed(4)); else el.style.removeProperty('--k');
    });
    // While the window shrinks to a phone, every step lays the page out anew. Only the hero is seen by then.
    base.doc.documentElement.classList.toggle('is-alone', t > 10.03);
    for (const [selector, on] of [['[data-year]', t >= 3.74], ['[name="period"]:not([data-year])', t < 3.74], ['#plan-plus', t >= 3.86]]) { const input = base.doc.querySelector(selector); if (input && input.checked !== on) input.checked = on; }
    base.to(along(plan.track, t));
    look(t, day, night);
  }

  // A pane of glass passes over the page, and under it the page is another one.
  function look(t, day, night) {
    if (!other) return;
    const width = geo.own.iw, high = geo.own.ih, scale = geo.own.s;
    let page = null, left = 1, right = 0, clip = '', wave = '', edge = null;
    // It comes over the page, stays until one has read it, and goes on.
    const pass = from => { left = 1 - soft(between(t, from + .06, from + .4)); right = soft(between(t, from + .7, from + .97)); };
    const cover = (from, to) => { left = 1 - soft(between(t, from, to)); };
    if (t >= 5.08 && t < BACK) { page = other; cover(5.08, BACK - .02); page.set({ audience: 'b2c', brand: null, theme: day }); page.to(0); }
    else if (t >= 6 && t < 7) { page = other; pass(6); page.set({ audience: 'b2b', brand: null, theme: day }); page.to(0); }
    else if (t >= 7 && t < 8 && foreign) { page = foreign; pass(7); page.set({ theme: day }); page.to(0); }
    else if (t >= 8.16 && t < 8.9) { page = other; left = 1 - soft(between(t, 8.22, 8.78)); page.set({ audience: 'b2c', brand: VIOLET, theme: day }); page.to(other.cards); }
    else if (t >= 9 && t < 9.76) {
      page = other;
      page.set({ audience: 'b2c', brand: VIOLET, theme: night }); page.to(other.cards);
      const button = page.doc.querySelector('.glass-theme-toggle').getBoundingClientRect(), k = between(t, 9.14, 9.66);
      const far = (k * k * 1.25 * Math.hypot(width, high) * scale).toFixed(1);
      // A mask and not a clip: Chrome cuts the glass in a clipped circle by its square.
      wave = `radial-gradient(circle at ${((button.left + button.width / 2) * scale).toFixed(1)}px ${((button.top + button.height / 2) * scale).toFixed(1)}px, #000 ${far}px, transparent calc(${far}px + 1px))`;
    }
    else if (t >= 9.76 && t < HOME) { page = other; cover(9.76, HOME - .02); page.set({ audience: 'b2c', brand: VIOLET, theme: night }); page.to(0); }
    for (const one of [other, foreign]) if (one) one.el.parentElement.style.visibility = one === page ? 'visible' : 'hidden';
    if (page && !wave) { clip = `inset(0 ${(right * 100).toFixed(2)}% 0 ${(left * 100).toFixed(2)}%)`; edge = left > .002 ? left : right > 0 && right < .998 ? 1 - right : null; }
    if (page) Object.assign(page.el.parentElement.style, { clipPath: clip, maskImage: wave, webkitMaskImage: wave });
    lens.style.visibility = edge === null || !page ? 'hidden' : 'visible';
    if (edge !== null) lens.style.setProperty('--at', (edge * width * scale).toFixed(1));
    if (high && page === other && page.cards === undefined) measure();
  }

  // From the line that is lit to the window
  let line = 0;
  function thread(t) {
    const now = Math.min(4, Math.max(1, Math.floor(t)));
    if (upright.matches || t > 5.2) return;
    const b = editor.querySelector(`[data-line="${now}"]`), text = b.querySelector('b').getBoundingClientRect(), box = stage.getBoundingClientRect(), to = win.getBoundingClientRect();
    const x = text.right + 10 - box.left, y = text.top + text.height / 2 - box.top;
    for (const [name, value] of [['--x1', `${x}px`], ['--y1', `${y}px`], ['--dx', Math.max(1, to.left - box.left - x)], ['--dy', to.top + to.height * .3 - box.top - y]]) stage.style.setProperty(name, value);
    line = now;
  }

  // Photos and their light at night, unpacked before they are needed: a picture that is
  // unpacked while one scrolls stops the page for a moment.
  const ready = one => { for (const img of one.doc.querySelectorAll('.glw-wall img, .glw-rise .glw-ground img, .glw-acts .glw-ground img, .glw-pick__room img, .glw-last .glw-ground img')) { img.loading = 'eager'; img.decode().catch(() => {}); } };

  const soon = () => { frame ||= requestAnimationFrame(draw); };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', () => { fit(); soon(); });
  addEventListener('site-theme', () => { measure(); soon(); });
  for (const media of [narrow, upright, calm]) media.addEventListener('change', () => { fit(); soon(); });
  lens = Object.assign(document.createElement('i'), { className: 'lens' });
  view.append(lens);
  // The dots at the lower edge jump to where the beat they stand for is in full swing.
  for (const [i, mark] of show.querySelectorAll('.mark').entries()) mark.style.setProperty('--at', i ? placeOf(i + .62).toFixed(4) : 0);
  show.placeOf = placeOf;
  fit(); draw();
  base.ready.then(async () => {
    fit(); draw();
    await base.doc.fonts?.ready; measure(); draw();
    if (calm.matches) return;
    ready(base);
    // The other two pages wait behind it, with what the show needs of them.
    const more = src => { const el = document.createElement('iframe'), pane = document.createElement('div'); pane.className = 'pane'; el.tabIndex = -1; el.title = ''; pane.append(el); view.insertBefore(pane, lens); return new Frame(el, src, `${BY_HAND}.glw-header{transition:none!important}main>:not(.glw-wall,.glw-rise,.glw-pick){display:none}`); };
    const beat = () => beatAt(progress());
    other = await inPeace(() => more(base.doc.URL).ready, () => beat() > 3.6);
    other.doc.querySelector('[data-year]').checked = true; other.doc.querySelector('#plan-plus').checked = true;
    ready(other);
    measure(); draw();
    foreign = await inPeace(() => more(`${DEMO}${isGerman ? 'en/' : ''}scene/`).ready, () => beat() > 5.6);
    ready(foreign);
    draw();
  });
}

/* ---------- Three looks ---------- */
// What they are stands in the HTML. Here each gets the demo in that look, standing
// still. One click, and the window plays what is special about its look: reading,
// tapping, scrolling. Never two at once, and never on the wheel: three pages that
// move along at a pace of their own look like a mistake, and they drop pictures.
const LOOKS = [['calm', L('Calm', 'Ruhig')], ['photo', L('With a photo', 'Mit Foto')], ['scene', L('As a stage', 'Als Bühne')]];
{
  const place = $('looks');
  const views = [...place.querySelectorAll('.look__view')], frames = [], plays = [];
  const REST = [0, 0, 640];                                       // where each of them stands
  const BEYOND = ['#features~*~*', '.glw-acts~*~*', '.glw-acts~*'];   // what lies further down than any of them ever goes
  let now = null;                                                 // the one that plays: { i, stop }
  const fit = () => views.forEach(view => view.style.setProperty('--s', Math.max(view.clientWidth / 1280, view.clientHeight / 920)));

  /** Moves a page to y within ms, as long as nobody stops it. */
  const go = (run, y, ms) => new Promise((done, stopped) => {
    const { one } = run, from = one.el.contentWindow.scrollY, start = performance.now();
    const step = t => { if (run.stopped) return stopped(); const k = bound((t - start) / ms); one.to(mix(from, y, soft(k))); k < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
  });
  const wait = (run, ms) => new Promise((done, stopped) => { moved = performance.now() + ms; setTimeout(() => (run.stopped ? stopped() : done()), ms); });
  const topOf = (one, name) => { const el = one.doc.querySelector(name), room = (920 - el.offsetHeight) / 2; return el.offsetTop - Math.max(0, room); };
  const STORY = [
    async run => { await go(run, topOf(run.one, '#features') + 10, 3000); await wait(run, 900); },
    async run => {
      const { doc } = run.one, touch = doc.createElement('i'), labels = [...doc.querySelectorAll('.glw-acts label')];
      touch.className = 'touch'; doc.body.append(touch);
      try {
        await go(run, topOf(run.one, '.glw-acts'), 1500);
        for (const n of [1, 2, 4]) {
          const box = labels[n].getBoundingClientRect();
          Object.assign(touch.style, { left: `${box.left + 150}px`, top: `${box.top + 28}px`, opacity: 1 });
          await wait(run, 620);
          touch.animate([{ scale: 1 }, { scale: .72 }, { scale: 1 }], { duration: 320, easing: 'ease-out' });
          labels[n].querySelector('input').checked = true;
          await wait(run, 1250);
        }
      } finally { touch.remove(); }
    },
    async run => {
      const hero = run.one.doc.querySelector('.glw-rise'), acts = run.one.doc.querySelector('.glw-acts');
      await go(run, hero.offsetHeight - 920, 2300); await wait(run, 500);
      await go(run, acts.offsetTop, 900); await go(run, acts.offsetTop + (acts.offsetHeight - 920) * .56, 4600);
    },
  ];
  const say = (i, on) => { plays[i].setAttribute('aria-pressed', String(on)); plays[i].querySelector('b').textContent = on ? L('Stop', 'Anhalten') : frames[i]?.seen ? L('Once more', 'Noch mal') : L('Show it', 'Vorführen'); };
  const stop = () => { if (now) { now.stopped = true; say(now.i, false); now = null; } };
  async function play(i) {
    if (now?.i === i) return stop();
    stop();
    const one = frames[i];
    if (!one?.doc?.querySelector('main')) return;
    const run = now = { i, one }; one.seen = true; say(i, true);
    // From the start, and without a ride back
    views[i].classList.add('is-back');
    try {
      await wait(run, 280); one.to(0); const first = one.doc.querySelectorAll('.glw-acts input')[1]; if (first) first.checked = true;
      views[i].classList.remove('is-back'); await wait(run, 450);
      await STORY[i](run);
    } catch { /* stopped */ }
    views[i].classList.remove('is-back');
    if (now === run) stop();
  }

  views.forEach((view, i) => {
    const button = plays[i] = Object.assign(document.createElement('button'), { type: 'button', className: 'look__play', hidden: true });
    button.innerHTML = '<span class="float"><svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.6v14.8a.9.9 0 0 0 1.4.8l11-7.4a.9.9 0 0 0 0-1.6l-11-7.4A.9.9 0 0 0 7 4.6Z"/></svg><svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg><b></b></span>';
    button.setAttribute('aria-describedby', view.parentElement.querySelector('h3').id ||= `look-${i}`);
    button.addEventListener('click', () => play(i));
    view.after(button);
    say(i, false);
  });

  const close = new Set();
  const open = i => {
    if (frames[i] || !close.has(i)) return;
    const el = Object.assign(document.createElement('iframe'), { title: '', tabIndex: -1 });
    views[i].append(el);
    const one = frames[i] = new Frame(el, new URL(views[i].dataset.page, location.href).href, `${BY_HAND}main>:is(${BEYOND[i]}){display:none!important}.touch{position:fixed;z-index:99;width:64px;height:64px;margin:-32px;border-radius:50%;opacity:0;background:rgba(255,255,255,.5);box-shadow:0 0 0 3px rgba(255,255,255,.95),0 0 0 5px rgba(20,16,10,.28),0 14px 34px rgba(0,0,0,.45);transition:left .5s cubic-bezier(.4,0,.2,1),top .5s cubic-bezier(.4,0,.2,1),opacity .3s}`);
    return one.ready.then(() => { one.set({ theme: dayOrNight() }); one.to(calm.matches ? 0 : REST[i]); plays[i].hidden = calm.matches; });
  };
  // A desk has them ready long before one gets there. A phone holds only what is near: three whole pages are a lot for it.
  const near = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const i = views.indexOf(target);
      if (isIntersecting) { close.add(i); if (!frames[i]) inPeace(() => open(i), () => inView(target)); continue; }
      close.delete(i);
      if (!frames[i]) continue;
      if (now?.i === i) stop();
      if (narrow.matches) { target.replaceChildren(); frames[i] = null; plays[i].hidden = true; }
    }
  }, { rootMargin: narrow.matches ? '700px 0px' : '6000px 0px' });
  // Whoever has moved on does not need it to go on playing.
  const seen = new IntersectionObserver(entries => { for (const { target, isIntersecting } of entries) if (!isIntersecting && now?.i === views.indexOf(target)) stop(); }, { threshold: .2 });
  for (const view of views) { near.observe(view); seen.observe(view); }
  new ResizeObserver(fit).observe(place);
  calm.addEventListener('change', () => { stop(); frames.forEach((one, i) => { if (one) { one.to(calm.matches ? 0 : REST[i]); plays[i].hidden = calm.matches; } }); });
  addEventListener('site-theme', () => { for (const one of frames) one?.set({ theme: dayOrNight() }); });

  // A look chosen here is taken along to the workbench.
  place.addEventListener('click', ({ target }) => {
    const id = target.closest('[data-look]')?.dataset.look;
    if (!id) return;
    dispatchEvent(new CustomEvent('site-look', { detail: id }));
    $('bauen').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  });
}

/* ---------- The workbench ---------- */
// The sections with the component each look has for them. `key` is its place in
// the page that holds them all, `demo/parts/`. Some have no calm version, then the
// calm look does not offer them.
{
  const same = name => ({ calm: [name], photo: [name], scene: [name] });
  const PARTS = [
    { id: 'hero', name: 'Hero', calm: ['Hero'], photo: ['HeroPhoto'], scene: ['HeroScene'] },
    { id: 'logos', name: L('Logos', 'Logos'), calm: ['LogoStrip'], photo: ['LogoPass'], scene: ['LogoPass'] },
    { id: 'compare', name: L('Before, after', 'Vorher, nachher'), photo: ['ComparePick'], scene: ['ComparePick'] },
    { id: 'features', name: L('Features', 'Funktionen'), calm: ['Features'], photo: ['FeatureScene', ' play="click"', 'FeaturePick'], scene: ['FeatureScene'] },
    { id: 'bento', name: L('Tiles', 'Kacheln'), calm: ['Bento'], photo: ['BentoPick'], scene: ['BentoPick'] },
    { id: 'levels', name: L('Levels', 'Stufen'), photo: ['LevelPick'], scene: ['LevelPick'] },
    { id: 'clock', name: L('Clock', 'Uhr'), photo: ['ClockPick'], scene: ['ClockPick'] },
    { id: 'process', name: L('Steps', 'Ablauf'), calm: ['Process'], photo: ['ProcessScene'], scene: ['ProcessScene'] },
    { id: 'flow', name: L('Flow', 'Flussbild'), ...same('Flow') },
    { id: 'showcase', name: L('Showcase', 'Schaufenster'), calm: ['Showcase'], photo: ['ShowcaseScene', ' play="click"', 'ShowcasePick'], scene: ['ShowcaseScene'] },
    { id: 'devices', name: L('Devices', 'Geräte'), photo: ['DevicePick'], scene: ['DevicePick'] },
    { id: 'stats', name: L('Figures', 'Zahlen'), calm: ['Stats'], photo: ['StatsScene'], scene: ['StatsScene'] },
    { id: 'cases', name: L('References', 'Referenzen'), calm: ['Cases'], photo: ['CasesPhoto'], scene: ['CasesPhoto'] },
    { id: 'pricing', name: L('Prices', 'Preise'), calm: ['Pricing'], photo: ['PricingPick'], scene: ['PricingPick'] },
    { id: 'quote', name: L('Quote', 'Zitat'), calm: ['Quote'], photo: ['QuotePhoto'], scene: ['QuotePhoto'] },
    { id: 'team', name: 'Team', calm: ['Team'], photo: ['TeamPhoto'], scene: ['TeamPhoto'] },
    { id: 'faq', name: L('Questions', 'Fragen'), calm: ['Faq'], photo: ['FaqSearch'], scene: ['FaqSearch'] },
    { id: 'contact', name: L('Contact', 'Kontakt'), calm: ['Contact'], photo: ['ContactPick'], scene: ['ContactPick'] },
    { id: 'cta', name: L('Last call', 'Schlusswort'), calm: ['CtaBanner'], photo: ['CtaPhoto'], scene: ['CtaPhoto'] },
  ];
  const START = { calm: ['hero', 'logos', 'features', 'process', 'pricing', 'faq', 'contact'], photo: ['hero', 'compare', 'bento', 'pricing', 'faq', 'contact'], scene: ['hero', 'features', 'clock', 'pricing', 'contact'] };
  const inLook = look => PARTS.filter(part => part[look]).map(({ id }) => id);
  const COLORS = [[null, '#bd5510', L('Orange', 'Orange')], [['#6fb2ff', '#1f5fc4'], '#1f5fc4', L('Blue', 'Blau')], [['#a78bfa', '#6a3dc8'], '#6a3dc8', L('Violet', 'Violett')], [['#5fcf9e', '#0f7350'], '#0f7350', L('Green', 'Grün')], [['#ff9ec4', '#b02a66'], '#b02a66', L('Pink', 'Pink')]];
  const state = { look: 'scene', order: inLook('scene'), on: new Set(START.scene), brand: 0, own: null, device: narrow.matches ? 'phone' : 'desk', file: 'index' };
  const byId = Object.fromEntries(PARTS.map(part => [part.id, part]));
  const bench = $('bench');
  const drop = (name, options, value) => `<div class="drop" role="group" aria-label="${name}" data-drop="${options[0][2] ?? ''}" style="--n:${options.length};--at:${options.findIndex(([id]) => id === value)}">${options.map(([id, label]) => `<button type="button" data-value="${id}" aria-pressed="${id === value}">${label}</button>`).join('')}</div>`;
  bench.innerHTML = `<div class="bench__top"><div>${drop(L('Look', 'Fassung'), LOOKS.map(([id, name]) => [id, name, 'look']), state.look)}</div>
      <div><div class="dots" role="group" aria-label="${L('Brand', 'Marke')}">${COLORS.map(([, color, name], i) => `<button type="button" style="--c:${color}" data-brand="${i}" aria-pressed="${!i}" aria-label="${name}" title="${name}"></button>`).join('')}<label title="${L('A colour of your own', 'Eigene Farbe')}"><input type="color" value="#7a5230" aria-label="${L('A colour of your own', 'Eigene Farbe')}"></label></div>
      ${drop(L('Device', 'Gerät'), [['desk', L('Desk', 'Rechner'), 'device'], ['phone', L('Phone', 'Telefon')]], state.device)}</div></div>
    <div class="parts"><p class="parts__say" aria-live="polite"><b></b><span></span></p><ol aria-label="${L('Sections, from top to bottom', 'Sektionen, von oben nach unten')}"></ol></div>
    <div class="stagebox"><div class="preview"><iframe title="${L('The page you put together', 'Die Seite, die du zusammenstellst')}"></iframe></div></div>
    <div class="file"><div class="file__tabs"><button type="button" class="chip" data-file="index" aria-pressed="true">index.astro</button><button type="button" class="chip" data-file="brand" aria-pressed="false">brand.css</button></div><button type="button" class="install" data-copy="">${icon('copy')}<span>${L('Copy', 'Kopieren')}</span></button><pre tabindex="0"><code></code></pre></div>`;
  const list = bench.querySelector('.parts ol'), box = bench.querySelector('.stagebox'), preview = bench.querySelector('.preview'), say = bench.querySelector('.parts__say');
  const STOCK = `${DEMO}${isGerman ? '' : 'en/'}parts/`;             // the page that holds every section
  let page = null;

  const chosen = () => state.order.filter(id => state.on.has(id));
  const brand = () => state.own ?? COLORS[state.brand][0];
  /** What the bench thinks of it. */
  function verdict() {
    const now = chosen(), at = id => now.indexOf(id), has = id => at(id) >= 0;
    if (!now.length) return L(['An empty page', 'Very quiet, loads at once, sells nothing.'], ['Eine leere Seite', 'Sehr ruhig, lädt sofort, verkauft nichts.']);
    if (!has('hero')) return L(['No hero', 'Your visitors have to guess where they are.'], ['Ohne Hero', 'Deine Besucher raten, wo sie gelandet sind.']);
    if (at('hero') > 0) return L(['The hero comes later', 'One can do that. Then it is not much of a hero.'], ['Der Hero kommt später', 'Kann man machen. Ein Held ist er dann nicht mehr.']);
    if (has('contact') && has('pricing') && at('contact') < at('pricing')) return L(['Signature first, price later', 'We know that from magazine subscriptions.'], ['Erst unterschreiben, dann der Preis', 'Das kennen wir von Zeitschriften.']);
    if (!has('contact') && has('pricing')) return L(['Prices, and nobody to pay', 'Add the contact, and the plan stands in the form.'], ['Preise, aber keine Kasse', 'Nimm den Kontakt dazu, dann steht der Tarif schon im Formular.']);
    if (!has('contact')) return L(['No contact', 'Brave.'], ['Ohne Kontakt', 'Mutig.']);
    if (now.length === state.order.length) return L(['Everything', 'Your visitors have brought some time, we hope.'], ['Alles drin', 'Hoffentlich haben deine Besucher Zeit mitgebracht.']);
    if (now.length > 9) return L([`${now.length} sections`, 'Down there only those read on who have lost their way.'], [`${now.length} Sektionen`, 'Ganz unten liest nur noch, wer sich verlaufen hat.']);
    if (now.length <= 3) return L(['Short', 'Nothing in the way. That is often enough.'], ['Kurz', 'Nichts im Weg. Das reicht oft.']);
    return L([`${now.length} sections, in good order`, 'That can go out.'], [`${now.length} Sektionen, gut sortiert`, 'So kann das raus.']);
  }
  function files() {
    const now = chosen().map(id => byId[id][state.look]), names = [...new Set(now.map(([name]) => name))];
    const index = `---\nimport BaseLayout from '../layouts/BaseLayout.astro';\n${state.look === 'calm' ? '' : "import Wall from '../components/Wall.astro';\n"}${names.map(name => `import ${name} from '../components/${name}.astro';`).join('\n')}\n---\n<BaseLayout>\n${state.look === 'calm' ? '' : '  <Wall />\n'}${now.map(([name, props = '']) => `  <${name}${props} />`).join('\n')}\n</BaseLayout>\n`;
    const colors = brand();
    const css = colors ? `:root, [data-theme="light"] {\n  --gl-color-primary: ${colors[0]};\n  --gl-color-primary-dark: ${colors[1]};\n}\n` : L('/* Orange comes with the template. There is nothing to write here. */\n', '/* Orange bringt die Vorlage mit. Hier gibt es nichts zu schreiben. */\n');
    return { index, brand: css };
  }
  const color = text => escape(text).replace(/(\/\*[\s\S]*?\*\/)|^(---)$|\b(import|from)\b|(&#39;[^&]*&#39;|&quot;[^&]*&quot;)|(--gl-[\w-]+)|(&lt;\/?[\w]+|\/&gt;|&gt;)|(#[0-9a-f]{6})/gm, (all, note, rule, word, string, token, tag, hex) => (note || rule ? `<i>${all}</i>` : word || tag ? `<b>${all}</b>` : token ? `<em>${all}</em>` : `<u>${all}</u>`)).replace(/'[^'\n]*'/g, all => `<u>${all}</u>`);

  function rows() {
    list.innerHTML = state.order.map(id => `<li data-id="${id}"><button type="button" class="parts__grip" aria-label="${byId[id].name}: ${L('move with the arrow keys', 'mit den Pfeiltasten verschieben')}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="3" r="1.5"/><circle cx="11" cy="3" r="1.5"/><circle cx="5" cy="8" r="1.5"/><circle cx="11" cy="8" r="1.5"/><circle cx="5" cy="13" r="1.5"/><circle cx="11" cy="13" r="1.5"/></svg></button><label><span>${byId[id].name}</span><span class="glass-toggle"><input class="glass-toggle__input" type="checkbox"${state.on.has(id) ? ' checked' : ''}><span class="glass-toggle__track"><span class="glass-toggle__thumb"></span></span></span></label></li>`).join('');
  }
  function tell() {
    const [head, text] = verdict(), all = files();
    say.children[0].textContent = head; say.children[1].textContent = text;
    bench.querySelector('.file code').innerHTML = color(all[state.file]);
    bench.querySelector('.file .install').dataset.copy = all[state.file];
  }
  /** Puts the page in the preview together: the same nodes, shown, hidden and set in order. */
  function build(show) {
    tell();
    const main = page?.doc?.querySelector('main');
    if (!main) return;
    // Whoever has followed a link in the preview is somewhere else by now. The next change leads back.
    if (!main.querySelector('[data-part]')) { page.el.src = STOCK; return; }
    const parts = Object.fromEntries([...main.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]));
    const keys = chosen().map(id => { const [name, , key] = byId[id][state.look]; return key ?? name; });
    for (const [key, el] of Object.entries(parts)) el.hidden = !keys.includes(key);
    main.classList.add('is-built');
    keys.forEach((key, i) => { if (main.querySelectorAll('[data-part]:not([hidden])')[i] !== parts[key]) main.append(...keys.slice(i).map(one => parts[one])); });
    page.wall ??= main.querySelector('.glw-wall');
    if (state.look === 'calm') page.wall.remove(); else main.prepend(page.wall);
    page.set({ brand: brand(), theme: dayOrNight() });
    if (show) { const [name, , key] = byId[show][state.look], el = parts[key ?? name]; page.el.contentWindow.scrollTo({ top: el.offsetTop - 60, behavior: calm.matches ? 'instant' : 'smooth' }); }
  }
  const SIZES = { desk: [1280, 860], phone: [390, 800] };
  function fit() {
    const [iw, ih] = SIZES[state.device], phone = state.device === 'phone', w = box.clientWidth, h = box.clientHeight;
    const s = phone ? Math.min((h - 48) / ih, (w - 48) / iw) : w / iw;
    preview.dataset.kind = state.device;
    for (const [name, value] of [['--iw', iw], ['--ih', phone ? ih : h / s], ['--s', s]]) preview.style.setProperty(name, value);
  }
  const press = (group, button) => { [...group.querySelectorAll('button')].forEach((one, i) => { one.setAttribute('aria-pressed', String(one === button)); if (one === button) group.style.setProperty('--at', i); }); };
  const setLook = look => { state.look = look; state.on = new Set(START[look]); state.order = inLook(look); press(bench.querySelector('[data-drop="look"]'), bench.querySelector(`[data-drop="look"] [data-value="${look}"]`)); rows(); build(); page?.el.contentWindow.scrollTo({ top: 0, behavior: 'instant' }); };

  bench.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    const { value, brand: dye, file } = button.dataset, kind = button.parentElement.dataset.drop;
    if (kind === 'look') setLook(value);
    if (kind === 'device') { press(button.parentElement, button); state.device = value; preview.classList.add('is-changing'); setTimeout(fit, 150); setTimeout(() => preview.classList.remove('is-changing'), 620); }
    if (dye) { state.brand = Number(dye); state.own = null; press(button.parentElement, button); button.parentElement.querySelector('label').classList.remove('is-on'); build(); }
    if (file) { state.file = file; for (const tab of bench.querySelectorAll('[data-file]')) tab.setAttribute('aria-pressed', String(tab === button)); tell(); }
  });
  // A colour of one's own: light for lines and lamps, dark enough for white letters.
  bench.querySelector('input[type="color"]').addEventListener('input', ({ target }) => {
    const rgb = [1, 3, 5].map(i => parseInt(target.value.slice(i, i + 2), 16)), hex = list => `#${list.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    const lum = list => { const [r, g, b] = list.map(v => { const c = v / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    let dark = rgb, light = rgb;
    while (1.05 / (lum(dark) + .05) < 4.6) dark = dark.map(v => v * .96);
    while (lum(light) < .38) light = light.map(v => v + (255 - v) * .05);
    state.own = [hex(light), hex(dark)];
    for (const one of target.closest('.dots').querySelectorAll('button')) one.setAttribute('aria-pressed', 'false');
    target.closest('label').classList.add('is-on');
    build();
  });
  list.addEventListener('change', ({ target }) => { const { id } = target.closest('li').dataset; if (target.checked) state.on.add(id); else state.on.delete(id); build(target.checked ? id : null); });

  // Order: by the grip, with a mouse, a finger or the arrow keys. The others glide out of the way.
  const glide = (change, moved) => {
    const before = [...list.children].map(li => [li, li.getBoundingClientRect().top]);
    change();
    for (const [li] of before) for (const old of li.getAnimations()) old.cancel();
    if (calm.matches) return;
    const ways = before.map(([li, top]) => [li, top - li.getBoundingClientRect().top]);
    for (const [li, way] of ways) if (way && li !== moved) li.animate([{ transform: `translateY(${way}px)` }, {}], { duration: 260, easing: 'cubic-bezier(.2, .9, .3, 1)' });
  };
  // Past the row above (-1) or below (1). In the page it is always the other one that moves:
  // a row that is taken out and put back in loses the finger that holds it, and the focus.
  const beside = (li, step) => (step < 0 ? li.previousElementSibling : li.nextElementSibling);
  const pass = (li, step) => { const other = beside(li, step); glide(() => (step < 0 ? li.after(other) : li.before(other)), li); };
  const settle = id => { state.order = [...list.children].map(li => li.dataset.id); build(state.on.has(id) ? id : null); };
  list.addEventListener('keydown', e => {
    const li = e.target.closest('.parts__grip')?.closest('li'), step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!li || !step) return;
    e.preventDefault();
    if (!beside(li, step)) return;
    pass(li, step); settle(li.dataset.id);
    li.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  list.addEventListener('pointerdown', down => {
    const grip = down.target.closest('.parts__grip');
    if (!grip || down.button || list.querySelector('.is-held')) return;
    down.preventDefault();
    const li = grip.closest('li'), end = new AbortController(), { signal } = end;
    // Counted on the page and not in the window: it may scroll below the hand.
    let y = down.clientY, from = y + scrollY, frame = 0;
    grip.setPointerCapture(down.pointerId); li.classList.add('is-held');
    const place = () => {
      let way = y + scrollY - from;
      for (let step, other; (step = Math.sign(way)) && (other = beside(li, step)) && Math.abs(way) > other.offsetHeight * .6; way = y + scrollY - from) { from += step * other.offsetHeight; pass(li, step); }
      if (!beside(li, -1)) way = Math.max(way, -6);
      if (!beside(li, 1)) way = Math.min(way, 6);
      li.style.translate = `0 ${way}px`;
    };
    const follow = () => {
      // At the edge of the window the page comes along, as long as the list goes on there.
      const { top, bottom } = list.getBoundingClientRect(), above = 130 - y, below = y - innerHeight + 90;
      const by = above > 0 && top < 110 ? -above : below > 0 && bottom > innerHeight - 30 ? below : 0;
      if (by) scrollBy({ top: Math.sign(by) * Math.min(18, 1 + Math.abs(by) / 7), behavior: 'instant' });
      place();
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    grip.addEventListener('pointermove', move => { y = move.clientY; }, { signal });
    grip.addEventListener('lostpointercapture', () => {
      end.abort(); cancelAnimationFrame(frame); place();
      glide(() => { li.style.translate = ''; li.classList.remove('is-held'); });
      settle(li.dataset.id);
    }, { signal });
  });

  rows(); tell(); fit();
  new ResizeObserver(fit).observe(box);
  addEventListener('site-theme', () => page?.set({ theme: dayOrNight() }));
  addEventListener('site-look', ({ detail }) => setLook(detail));
  new IntersectionObserver((entries, watch) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    watch.disconnect();
    // All sections at once would be a lot to lay out. They stay hidden until it is clear which ones are wanted.
    inPeace(() => {
      const one = new Frame(preview.querySelector('iframe'), STOCK, 'main:not(.is-built)>[data-part]{display:none}');
      one.el.addEventListener('load', () => { if (one.doc?.querySelector('[data-part]')) { page = one; page.wall = null; build(); } });
      return one.ready;
    }, () => inView(bench));
  }, { rootMargin: narrow.matches ? '900px 0px' : '4000px 0px' }).observe(bench);
}

/* ---------- Who uses it ---------- */
// The page holds one list of links. Here it becomes two rows that run in step: a
// quiet one, and the same once more under the lens, larger. Each row is there
// twice, so that it goes on without a gap; only the first can be reached by tab.
{
  const use = $('einsatz'), strip = use.querySelector('.use__strip'), far = strip.querySelector('.use__track'), list = far.firstElementChild;
  const copy = () => { const row = list.cloneNode(true); row.setAttribute('aria-hidden', 'true'); for (const link of row.querySelectorAll('a')) link.tabIndex = -1; return row; };
  strip.insertAdjacentHTML('beforeend', '<div class="use__lens" aria-hidden="true"><div class="use__near"><div class="use__track"></div></div></div>');
  use.insertAdjacentHTML('beforeend', `<label class="use__stop float"><input type="checkbox" aria-label="${L('Stop the names', 'Namen anhalten')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="hold" d="M8 5.5v13M16 5.5v13"/><path class="go" d="M8 5.2v13.6L19 12Z"/></svg></label>`);
  const near = strip.querySelector('.use__near .use__track');
  far.append(copy()); near.append(copy(), copy());
  use.classList.add('is-live');
  // The name in focus glides under the lens: both rows go to the place where it stands in the middle.
  list.addEventListener('focusin', ({ target: link }) => {
    if (!link.matches(':focus-visible')) return;
    const at = link.getBoundingClientRect(), half = far.scrollWidth / 2, to = at.left - far.getBoundingClientRect().left + at.width / 2 - strip.clientWidth / 2;
    for (const run of [far, near].flatMap(track => track.getAnimations())) run.currentTime = ((to + half) % half) / half * run.effect.getComputedTiming().duration;
  });
}

/* ---------- The prompt ---------- */
{
  const form = $('ask'), text = $('prompt'), button = $('prompt-copy');
  const write = () => {
    for (const mark of text.querySelectorAll('[data-from]')) mark.textContent = form.elements[mark.dataset.from].value.trim() || '…';
    button.dataset.copy = text.textContent;
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', e => e.preventDefault());
  write();
}

/* A copy button answers. */
document.addEventListener('click', ({ target }) => {
  const label = target.closest('.install[data-copy]')?.querySelector('span');
  if (!label || label.dataset.was) return;
  label.dataset.was = label.textContent;
  label.textContent = L('Copied', 'Kopiert');
  setTimeout(() => { label.textContent = label.dataset.was; delete label.dataset.was; }, 1400);
});
