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

/** The demo in a frame: its light, its audience, its brand, its place. */
class Frame {
  constructor(el, src, dress) {
    Object.assign(this, { el, now: {}, y: -1 });
    this.ready = new Promise(done => {
      const look = () => {
        const doc = el.contentDocument;
        if (!doc?.body || doc.readyState !== 'complete' || doc.URL === 'about:blank') return;
        this.now = {}; this.y = -1;
        const style = doc.createElement('style');
        style.textContent = `html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar{display:none}${dress ?? ''}`;
        doc.head.append(style);
        done(this);
      };
      el.addEventListener('load', look);
      if (src) el.src = src; else look();
    });
  }
  get doc() { return this.el.contentDocument; }
  /** Only what has changed: every one of these paints the whole page anew. */
  set(state) {
    const { documentElement: html } = this.doc;
    for (const [name, value] of Object.entries(state)) {
      if (this.now[name] === value) continue;
      this.now[name] = value;
      if (name === 'theme') html.dataset.theme = value;
      if (name === 'audience') { html.dataset.audience = value; for (const b of this.doc.querySelectorAll('[data-audience-btn]')) b.setAttribute('aria-pressed', String(b.dataset.audienceBtn === value)); }
      if (name === 'brand') { const colors = value ? { '--gl-color-primary': value[0], '--gl-color-primary-dark': value[1] } : { '--gl-color-primary': '', '--gl-color-primary-dark': '' }; for (const [token, color] of Object.entries(colors)) html.style.setProperty(token, color); }
    }
  }
  to(y) { const at = Math.round(y); if (at !== this.y) { this.y = at; this.el.contentWindow.scrollTo({ top: at, behavior: 'instant' }); } }
}

/* ---------- The show ---------- */
{
  const show = $('show'), stage = show.querySelector('.show__stage'), win = $('window'), view = win.querySelector('.window__view');
  const tell = show.querySelector('.tell'), editor = show.querySelector('.editor');
  const BEATS = 11.3, VIOLET = ['#a78bfa', '#6a3dc8'];
  const FALLS = [[1.04, 1.5], [2.14, 2.6], [3.12, 3.55], [4.12, 4.55]];         // when each section falls
  // A section on its way is a sheet of its own: with the wall it will lie on, and a shade under it.
  const DRESS = `
    .glw-header{transition:none!important}.glass-menu.glw-looks{display:none}
    main>:not(.glw-wall,.glw-rise,.glw-acts,.glw-pick,.glw-last){display:none}
    main>section.is-waiting{visibility:hidden}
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

  // Where the sections lie in the page of the frame, and with it the way it scrolls.
  function measure() {
    plan = null;
    const { doc } = base;
    if (!doc?.querySelector('main > .glw-last') || !geo) return;
    for (const [name, value] of [['--iw', geo.own.iw], ['--ih', geo.own.ih]]) win.style.setProperty(name, value);
    const sections = ['.glw-rise', '.glw-acts', '.glw-pick', '.glw-last'].map(name => doc.querySelector(`main > ${name}`)), h = geo.own.ih;
    const [hero, acts, pick, last] = sections.map(el => ({ top: el.offsetTop, len: el.offsetHeight - h, height: el.offsetHeight }));
    const wall = doc.querySelector('.glw-wall img:not([hidden])');
    for (const el of sections) el.style.setProperty('--sheet', `url(${doc.querySelector(`.glw-wall .glw-ground__${dayOrNight() === 'dark' ? 'night' : 'day'}`)?.src ?? wall?.src ?? ''})`);
    const cards = Math.min(pick.top + pick.height - h, pick.top + (narrow.matches ? 330 : 178)), end = last.top + (last.height - h) / 2;
    plan = { sections, cards, track: [[0, 0], [1.56, 0], [1.95, hero.len], [2.13, acts.top], [2.62, acts.top], [2.98, acts.top + acts.len * .78], [3.12, pick.top], [3.56, pick.top], [3.7, cards], [3.99, cards], [4.12, end], [5.02, end], [5.55, 0], [7.98, 0], [8.14, cards], [9.98, cards], [10.1, 0], [99, 0]] };
    if (other?.doc?.querySelector('.glw-pick')) other.cards = other.doc.querySelector('.glw-pick').offsetTop + cards - pick.top;
  }
  const along = (track, t) => { const i = track.findIndex(([at]) => at > t), [t0, y0] = track[i - 1], [t1, y1] = track[i]; return mix(y0, y1, soft(between(t, t0, t1))); };

  function draw() {
    frame = 0;
    if (calm.matches) { base.doc?.body && base.set({ theme: dayOrNight() }); document.body.classList.remove('is-showing'); return; }
    const box = show.getBoundingClientRect();
    document.body.classList.toggle('is-showing', box.top < 90 && box.bottom > innerHeight * .75);
    if (!geo || box.bottom < -400 || box.top > innerHeight * 1.5) return;
    const p = progress(), t = p * BEATS;
    if (!CSS.supports('animation-timeline: scroll()')) stage.style.setProperty('--p', p);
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
    if (t >= 6 && t < 7) { page = other; pass(6); page.set({ audience: 'b2b', brand: null, theme: day }); page.to(0); }
    else if (t >= 7 && t < 8 && foreign) { page = foreign; pass(7); page.set({ theme: day }); page.to(0); }
    else if (t >= 8.16 && t < 8.9) { page = other; left = 1 - soft(between(t, 8.22, 8.78)); page.set({ audience: 'b2c', brand: VIOLET, theme: day }); page.to(other.cards); }
    else if (t >= 9 && t < 9.8) {
      page = other;
      page.set({ audience: 'b2c', brand: VIOLET, theme: night }); page.to(other.cards);
      const button = page.doc.querySelector('.glass-theme-toggle').getBoundingClientRect(), k = between(t, 9.14, 9.66);
      const far = (k * k * 1.25 * Math.hypot(width, high) * scale).toFixed(1);
      // A mask and not a clip: Chrome cuts the glass in a clipped circle by its square.
      wave = `radial-gradient(circle at ${((button.left + button.width / 2) * scale).toFixed(1)}px ${((button.top + button.height / 2) * scale).toFixed(1)}px, #000 ${far}px, transparent calc(${far}px + 1px))`;
    }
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

  const soon = () => { frame ||= requestAnimationFrame(draw); };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', () => { fit(); soon(); });
  addEventListener('site-theme', () => { measure(); soon(); });
  for (const media of [narrow, upright, calm]) media.addEventListener('change', () => { fit(); soon(); });
  lens = Object.assign(document.createElement('i'), { className: 'lens' });
  view.append(lens);
  fit(); draw();
  base.ready.then(async () => {
    fit(); draw();
    await base.doc.fonts?.ready; measure(); draw();
    if (calm.matches) return;
    // The other two pages wait behind it, with what the show needs of them.
    const more = src => { const el = document.createElement('iframe'), pane = document.createElement('div'); pane.className = 'pane'; el.tabIndex = -1; el.title = ''; pane.append(el); view.insertBefore(pane, lens); return new Frame(el, src, '.glw-header{transition:none!important}.glass-menu.glw-looks,main>:not(.glw-wall,.glw-rise,.glw-pick){display:none}'); };
    other = await more(base.doc.URL).ready;
    other.doc.querySelector('[data-year]').checked = true; other.doc.querySelector('#plan-plus').checked = true;
    measure(); draw();
    foreign = await more(`${DEMO}${isGerman ? 'en/' : ''}scene/`).ready;
    draw();
  });
}

/* ---------- Three looks ---------- */
// What they are stands in the HTML. Here each gets the demo in that look, and
// while the section passes, the three pages scroll along: one sees how each of
// them moves.
const LOOKS = [['calm', L('Calm', 'Ruhig')], ['photo', L('With a photo', 'Mit Foto')], ['scene', L('As a stage', 'Als Bühne')]];
{
  const place = $('looks');
  const views = [...place.querySelectorAll('.look__view')], frames = [];
  const fit = () => views.forEach(view => view.style.setProperty('--s', Math.max(view.clientWidth / 1280, view.clientHeight / 920)));
  // A phone holds only what is near: three whole pages are a lot for it.
  const near = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const i = views.indexOf(target);
      if (isIntersecting && !frames[i]) {
        const el = Object.assign(document.createElement('iframe'), { title: '', tabIndex: -1 });
        target.append(el);
        frames[i] = new Frame(el, new URL(target.dataset.page, location.href).href, '.glass-menu.glw-looks{display:none}');
        frames[i].ready.then(one => { one.set({ theme: dayOrNight() }); roll(); });
      } else if (!isIntersecting && frames[i] && narrow.matches) { target.replaceChildren(); frames[i] = null; }
    }
  }, { rootMargin: '700px 0px' });
  let frame = 0;
  function roll() {
    frame = 0;
    views.forEach((view, i) => {
      const one = frames[i], box = view.getBoundingClientRect();
      if (!one?.doc?.querySelector('main') || box.bottom < 0 || box.top > innerHeight) return;
      const k = between(innerHeight * .62 - box.top, 0, innerHeight * .62);
      one.to(calm.matches ? 0 : k * (i === 2 ? 1000 : i === 1 ? 1500 : 900));
    });
  }
  views.forEach(view => near.observe(view));
  new ResizeObserver(fit).observe(place);
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(roll); }, { passive: true });
  addEventListener('site-theme', () => { for (const one of frames) one?.set({ theme: dayOrNight() }); });
  place.addEventListener('click', ({ target }) => {
    const id = target.closest('[data-look]')?.dataset.look;
    if (!id) return;
    dispatchEvent(new CustomEvent('site-look', { detail: id }));
    $('bauen').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  });
}

/* ---------- The workbench ---------- */
// The sections with the component each look has for them. `key` is its place in
// the page that holds them all, `demo/parts/`.
{
  const same = name => ({ calm: [name], photo: [name], scene: [name] });
  const PARTS = [
    { id: 'hero', name: 'Hero', calm: ['Hero'], photo: ['HeroPhoto'], scene: ['HeroScene'] },
    { id: 'logos', name: L('Logos', 'Logos'), ...same('LogoStrip') },
    { id: 'features', name: L('Features', 'Funktionen'), calm: ['Features'], photo: ['FeatureScene', ' play="click"', 'FeaturePick'], scene: ['FeatureScene'] },
    { id: 'bento', name: L('Tiles', 'Kacheln'), ...same('Bento') },
    { id: 'process', name: L('Steps', 'Ablauf'), ...same('Process') },
    { id: 'flow', name: L('Flow', 'Flussbild'), ...same('Flow') },
    { id: 'showcase', name: L('Showcase', 'Schaufenster'), ...same('Showcase') },
    { id: 'stats', name: L('Figures', 'Zahlen'), ...same('Stats') },
    { id: 'cases', name: L('References', 'Referenzen'), ...same('Cases') },
    { id: 'pricing', name: L('Prices', 'Preise'), calm: ['Pricing'], photo: ['PricingPick'], scene: ['PricingPick'] },
    { id: 'quote', name: L('Quote', 'Zitat'), ...same('Quote') },
    { id: 'team', name: 'Team', ...same('Team') },
    { id: 'faq', name: L('Questions', 'Fragen'), ...same('Faq') },
    { id: 'contact', name: L('Contact', 'Kontakt'), calm: ['Contact'], photo: ['ContactPick'], scene: ['ContactPick'] },
    { id: 'cta', name: L('Last call', 'Schlusswort'), ...same('CtaBanner') },
  ];
  const START = { calm: ['hero', 'logos', 'features', 'process', 'pricing', 'faq', 'contact'], photo: ['hero', 'features', 'cases', 'pricing', 'faq', 'contact'], scene: ['hero', 'features', 'pricing', 'contact'] };
  const COLORS = [[null, '#bd5510', L('Orange', 'Orange')], [['#6fb2ff', '#1f5fc4'], '#1f5fc4', L('Blue', 'Blau')], [['#a78bfa', '#6a3dc8'], '#6a3dc8', L('Violet', 'Violett')], [['#5fcf9e', '#0f7350'], '#0f7350', L('Green', 'Grün')], [['#ff9ec4', '#b02a66'], '#b02a66', L('Pink', 'Pink')]];
  const state = { look: 'scene', order: PARTS.map(({ id }) => id), on: new Set(START.scene), brand: 0, own: null, device: narrow.matches ? 'phone' : 'desk', file: 'index' };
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
    if (now.length === PARTS.length) return L(['Everything', 'Your visitors have brought some time, we hope.'], ['Alles drin', 'Hoffentlich haben deine Besucher Zeit mitgebracht.']);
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
    if (!page?.doc) return;
    const main = page.doc.querySelector('main'), parts = Object.fromEntries([...main.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]));
    const keys = chosen().map(id => { const [name, , key] = byId[id][state.look]; return key ?? name; });
    for (const [key, el] of Object.entries(parts)) el.hidden = !keys.includes(key);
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
  const setLook = look => { state.look = look; state.on = new Set(START[look]); state.order = PARTS.map(({ id }) => id); press(bench.querySelector('[data-drop="look"]'), bench.querySelector(`[data-drop="look"] [data-value="${look}"]`)); rows(); build(); page?.to(0); };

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
  const glide = change => {
    const before = new Map([...list.children].map(li => [li, li.getBoundingClientRect().top]));
    change();
    if (!calm.matches) for (const [li, top] of before) { const moved = top - li.getBoundingClientRect().top; if (moved && !li.classList.contains('is-held')) li.animate([{ transform: `translateY(${moved}px)` }, {}], { duration: 260, easing: 'cubic-bezier(.2, .9, .3, 1)' }); }
  };
  const settle = id => { state.order = [...list.children].map(li => li.dataset.id); build(state.on.has(id) ? id : null); };
  list.addEventListener('keydown', e => {
    const grip = e.target.closest('.parts__grip'), step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!grip || !step) return;
    e.preventDefault();
    const li = grip.closest('li'), next = step < 0 ? li.previousElementSibling : li.nextElementSibling;
    if (!next) return;
    glide(() => (step < 0 ? next.before(li) : next.after(li)));
    grip.focus(); settle(li.dataset.id);
  });
  list.addEventListener('pointerdown', down => {
    const grip = down.target.closest('.parts__grip');
    if (!grip || down.button) return;
    down.preventDefault();
    const li = grip.closest('li');
    let start = down.clientY;
    grip.setPointerCapture(down.pointerId); li.classList.add('is-held');
    const move = e => {
      let by = e.clientY - start;
      const next = by > 0 ? li.nextElementSibling : li.previousElementSibling, high = li.offsetHeight;
      if (next && Math.abs(by) > high * .6) { glide(() => (by > 0 ? next.after(li) : next.before(li))); start += Math.sign(by) * high; by = e.clientY - start; }
      li.style.translate = `0 ${by}px`;
    };
    const up = () => { grip.removeEventListener('pointermove', move); li.style.translate = ''; li.classList.remove('is-held'); settle(li.dataset.id); };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('lostpointercapture', up, { once: true });
  });

  rows(); tell(); fit();
  new ResizeObserver(fit).observe(box);
  addEventListener('site-theme', () => page?.set({ theme: dayOrNight() }));
  addEventListener('site-look', ({ detail }) => setLook(detail));
  new IntersectionObserver((entries, watch) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    watch.disconnect();
    new Frame(preview.querySelector('iframe'), `${DEMO}${isGerman ? '' : 'en/'}parts/`).ready.then(one => { page = one; build(); });
  }, { rootMargin: '900px 0px' }).observe(bench);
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
