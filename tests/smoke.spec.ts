import { test, expect, type Page } from '@playwright/test';

/**
 * Smoke-Tests — laufen im CI vor jedem Deploy (Job "test" in deploy.yml).
 * Prüft die manuelle Abnahme-Matrix: {dark, light} × {B2C, B2B} × {Desktop, 390 px},
 * No-JS-Fallbacks, Navigation von Unterseiten (base-Präfix) und Konsolenfehler.
 *
 * URLs sind bewusst RELATIV (ohne führenden Slash): baseURL in
 * playwright.config.ts endet auf den base-Pfad, absolute Pfade würden ihn verwerfen.
 *
 * reducedMotion 'reduce' ist global gesetzt (playwright.config.ts) — ohne diese
 * Emulation frieren klick-initiierte Navigationen wegen der Cross-Document
 * View Transitions in Headless-Chrome ein. Siehe SKILL.md §3.
 */

test.beforeEach(async ({ page }) => {
  // use.reducedMotion aus der Config kommt beim Fixture-Kontext nicht
  // zuverlässig an (beobachtet mit Playwright 1.61: matchMedia meldet false,
  // obwohl die Option im aufgelösten Projekt steht) — deshalb hier erzwungen.
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const pages = [
  { path: '', name: 'Startseite' },
  { path: 'blog/', name: 'Blog-Übersicht' },
  { path: 'blog/papierkram-wochenende/', name: 'Blog-Artikel' },
  { path: 'impressum/', name: 'Impressum' },
  { path: 'datenschutz/', name: 'Datenschutz' },
  { path: 'en/', name: 'EN-Startseite' },
  { path: 'en/impressum/', name: 'EN-Imprint' },
  { path: 'en/datenschutz/', name: 'EN-Privacy' },
  { path: 'scene/', name: 'Fassung Bühne' },
  { path: 'photo/', name: 'Fassung Foto' },
  { path: 'workshop/', name: 'Betrieb' },
  { path: 'en/scene/', name: 'EN-Fassung Bühne' },
  { path: 'en/photo/', name: 'EN-Fassung Foto' },
  { path: 'en/workshop/', name: 'EN-Betrieb' },
  { path: 'cases/stadtwerke/', name: 'Referenz' },
  { path: 'en/cases/kanzlei/', name: 'EN-Referenz' },
];

for (const p of pages) {
  test(`${p.name} rendert ohne Konsolenfehler`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(String(err)));

    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

for (const scheme of ['dark', 'light'] as const) {
  test(`Theme ${scheme}: B2C-Default und Umschalten auf B2B`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('');
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);

    // Default-Ansicht: B2C sichtbar, B2B versteckt
    await expect(page.locator('h1.only-b2c')).toBeVisible();
    await expect(page.locator('h1.only-b2b')).toBeHidden();

    await page.locator('[data-audience-btn="b2b"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-audience', 'b2b');
    await expect(page.locator('h1.only-b2b')).toBeVisible();
    await expect(page.locator('h1.only-b2c')).toBeHidden();
  });
}

test('Theme-Toggle wechselt das Farbschema', async ({ page }) => {
  await page.goto('');
  const html = page.locator('html');
  const before = await html.getAttribute('data-theme');
  await page.locator('#themeToggle').click();
  const after = await html.getAttribute('data-theme');
  expect(after).not.toBe(before);
  expect(['dark', 'light']).toContain(after);
});

test('Navigation: Startseite → Blog → Artikel → Anker von Unterseite', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'Desktop-Nav ist mobil ausgeblendet');
  await page.goto('');

  await page.locator('.glw-nav a', { hasText: 'Blog' }).click();
  await expect(page).toHaveURL(/\/blog\/$/);

  await page.locator('.glw-postlist h2 a').first().click();
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('.glw-prose--article')).toBeVisible();

  // Anker-Link von der Unterseite zurück auf den One-Pager (muss base-sicher sein)
  await page.locator('.glw-nav a', { hasText: 'Preise' }).click();
  await expect(page).toHaveURL(/\/#preise$/);
  await expect(page.locator('#preise')).toBeVisible();
});

test('Footer-Brand (#top) scrollt zurück nach oben', async ({ page }) => {
  await page.goto('');
  const brand = page.locator('.glw-footer .glw-brand');
  await brand.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  // id="top" liegt auf dem glass-bg-Wrapper (BaseLayout) — auf dem fixed
  // Header würde der Same-Page-Anker nicht scrollen.
  await brand.click();
  await expect(page).toHaveURL(/#top$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('Skip-Link: erster Tab-Stopp, springt über den Header in den Inhalt', async ({ page }) => {
  await page.goto('');
  await page.keyboard.press('Tab');
  const skip = page.locator('.glw-skip');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveText('Zum Inhalt springen');
  // Mit Fokus im Viewport (ohne Fokus liegt er darüber)
  expect((await skip.boundingBox())?.y).toBeGreaterThanOrEqual(0);

  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
  // Der nächste Tab-Stopp liegt im Inhalt — die zehn Header-Stopps sind übersprungen
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(true);
});

test('Skip-Link spricht die Sprache der Seite, auch auf der zweisprachigen 404', async ({ page }) => {
  for (const [path, label] of [
    ['en/', 'Skip to content'],
    ['diese-seite-gibt-es-nicht/', 'Zum Inhalt springen'],
    ['en/diese-seite-gibt-es-nicht/', 'Skip to content'],
  ]) {
    await page.goto(path);
    await page.keyboard.press('Tab');
    await expect(page.locator('.glw-skip:focus'), path).toHaveText(label);
  }
});

test('Landmarks: jede Seite hat genau ein <main>, Header und Footer liegen außerhalb', async ({ page }) => {
  for (const path of [...pages.map((p) => p.path), 'diese-seite-gibt-es-nicht/']) {
    await page.goto(path);
    await expect(page.locator('main'), path || '/').toHaveCount(1);
    await expect(page.locator('main .glw-header, main .glw-footer'), path || '/').toHaveCount(0);
  }
});

test('Überschriften: jede Seite beginnt auf Ebene 1 und überspringt keine', async ({ page }) => {
  // Screenreader springen von Überschrift zu Überschrift. Fehlt eine Ebene, klingt das nach
  // fehlendem Inhalt; die Spaltentitel im Footer waren <h4> nach <h2> (Issue #23)
  for (const path of [...pages.map((p) => p.path), 'diese-seite-gibt-es-nicht/', 'en/diese-seite-gibt-es-nicht/']) {
    await page.goto(path);
    for (const audience of ['b2c', 'b2b']) {
      await page.locator('html').evaluate((el, value) => el.setAttribute('data-audience', value), audience);
      // getByRole findet nur, was vorgelesen wird: weder die andere Zielgruppe noch aria-hidden
      const levels = await page.getByRole('heading').evaluateAll((els) => els.map((el) => Number(el.getAttribute('aria-level') ?? el.tagName.slice(1))));
      expect(levels.length, `${path || '/'} ${audience}`).toBeGreaterThan(1);
      expect(levels.filter((level, i) => level > (levels[i - 1] ?? 0) + 1), `${path || '/'} ${audience}: ${levels.join(' ')}`).toEqual([]);
    }
  }
});

test('Header-CTA: ein Link je Zielgruppe, unter 900 px im Menü statt im Header', async ({ page }) => {
  await page.goto('');
  const cta = page.locator('.glw-header__cta.only-b2c');
  if (test.info().project.name === 'mobile') {
    // Als Link schlug GlassKits a.glass-btn die Ausblendregel — der CTA blieb stehen
    // und schob den Menü-Button aus dem Bild (Issue #18)
    await expect(cta).toBeHidden();
    const toggle = await page.locator('.glw-mobilenav__toggle').boundingBox();
    expect(toggle!.x + toggle!.width).toBeLessThanOrEqual(390);
  } else {
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', /#preise$/);
    await page.locator('[data-audience-btn="b2b"]').click();
    await expect(page.locator('.glw-header__cta.only-b2b')).toBeVisible();
    await expect(page.locator('.glw-header__cta.only-b2b')).toHaveAttribute('href', /#kontakt$/);
  }
});

test('Kopf und Fuß: Jeder Anker auf dieser Seite hat ein Ziel', async ({ page }) => {
  for (const { path } of pages.filter(({ path }) => /^(en\/)?(\w+\/)?$/.test(path) && !/blog|impressum|datenschutz/.test(path))) {
    await page.goto(path);
    const dead = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('.glw-header a, .glw-footer a, main a')]
      .filter((a) => a.hash && a.pathname === location.pathname && !document.getElementById(decodeURIComponent(a.hash.slice(1))))
      .map((a) => `${a.hash} (${a.textContent!.trim()})`));
    expect(dead, path || 'Startseite').toEqual([]);
  }
});

test('Schmale Telefone: Kopfzeile und Buttons bleiben im Bild', async ({ page }) => {
  // .glass-bg schneidet ab, was übersteht: Kein Scrollbalken verrät es, und zuerst fehlte der Menü-Knopf
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 700 });
    for (const path of ['', 'en/', 'impressum/']) {
      await page.goto(path);
      const outside = await page.evaluate(() => [...document.querySelectorAll('.glw-header__inner *, .glass-btn')]
        .filter((el) => el.getClientRects().length && !el.closest('.glw-mobilenav__panel, .glw-skip, [aria-hidden="true"]'))
        .filter((el) => { const r = el.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; })
        .map((el) => el.getAttribute('class') ?? el.tagName));
      expect(outside, `${path || '/'} bei ${width} px`).toEqual([]);
    }
  }
});

test('Schmale Telefone: Der Theme-Schalter weicht nur einem Sprachschalter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('');
  const toggle = page.locator('.glw-header .glass-theme-toggle'), menu = page.locator('.glw-mobilenav__toggle');
  const twoLanguages = await page.locator('.glw-header :is(.glw-lang, .glw-langmenu)').count();
  if (twoLanguages) await expect(toggle).toBeHidden();
  // Wie auf einer Seite mit einer Sprache: LanguageSwitcher rendert nichts.
  await page.evaluate(() => document.querySelectorAll('.glw-header :is(.glw-lang, .glw-langmenu)').forEach((el) => el.remove()));
  await expect(toggle).toBeVisible();
  const box = (await menu.boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});

test('Linien-Icons und Zierzeichen folgen --gl-color-primary-text, Verlaufsschrift ihren Stellschrauben', async ({ page }) => {
  // Eine Marke mit dunkler Primärfarbe hellt den Akzent im Dark-Theme auf (Issue #19, brand.css)
  await page.goto('');
  await page.addStyleTag({ content: ':root { --gl-color-primary-text: rgb(1, 2, 3); --glw-gradient-text-from: rgb(4, 5, 6); --glw-gradient-text-to: rgb(7, 8, 9); }' });
  await expect(page.locator('.glw-quote__mark').first()).toHaveCSS('color', 'rgb(1, 2, 3)');
  await expect(page.locator('.glw-microtrust svg').first()).toHaveCSS('stroke', 'rgb(1, 2, 3)');
  for (const sel of ['.glw-display .glw-glint', '.glw-stat__num', '.glw-case__metric']) {
    await expect(page.locator(sel).first(), sel).toHaveCSS('background-image', /rgb\(4, 5, 6\).*rgb\(7, 8, 9\)/);
  }
  // Flächen bleiben Primary: Buttons ändern sich nicht
  await expect(page.locator('.glass-btn--primary').first()).not.toHaveCSS('background-image', /rgb\(1, 2, 3\)/);
});

/** LUMENs Artikel haben alle ein Foto. Die Karte ohne eines bleibt Teil der Vorlage, hier kommt sie dazu. */
const plainPost = (page: Page) => page.locator('.glw-postlist').evaluate((list) => {
  list.insertAdjacentHTML('beforeend', '<article class="glass-card glw-post-card"><p>Ohne Foto</p><a class="glw-post-card__more" href="#top">Weiterlesen</a></article>');
});

test('Akzent als Schrift folgt --gl-color-primary-on-glass, auf Karten wie auf der Seite', async ({ page }) => {
  // Auf Karten seit GlassKit 1.35, seit 1.48 auch auf der Seite: Wo die Aurora am hellsten ist, las
  // sich das Orange selbst nur mit 3,1:1. Zeichen, die nicht gelesen werden, behalten die Markenfarbe
  const glass = ':root { --gl-color-primary-on-glass: rgb(1, 2, 3); }';
  await page.goto('');
  await page.addStyleTag({ content: glass });
  for (const sel of ['.glw-eyebrow', '.glw-footer__bottom a', '.glw-step__num', '.glw-contact .glass-checkbox__label a']) {
    await expect(page.locator(sel).first(), sel).toHaveCSS('color', 'rgb(1, 2, 3)');
  }
  await expect(page.locator('.glw-quote__mark').first()).not.toHaveCSS('color', 'rgb(1, 2, 3)');

  await page.goto('blog/');
  await plainPost(page);
  await page.addStyleTag({ content: glass });
  await expect(page.locator('.glw-post-card__more').first()).toHaveCSS('color', 'rgb(1, 2, 3)');
});

test('Fokus: genau eine Markierung je Element, alle in --gl-focus-ring', async ({ page }) => {
  // GlassKit markiert seine Bausteine seit 1.40 selbst, die Outline aus site.css gilt nur für
  // Elemente ohne glass-Klasse. Sonst lägen an Feldern zwei Ringe nebeneinander, und in der FAQ
  // schnitte .glass-accordion__item (overflow: hidden) die Outline ab
  await page.goto('');
  await page.addStyleTag({ content: ':root { --gl-focus-ring: rgb(1, 2, 3); }' });
  const tab = async (sel: string) => {
    const el = page.locator(sel).first();
    await el.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(el, sel).toBeFocused();
    return el;
  };

  for (const sel of ['.glw-seg__btn', '.glw-hero .glass-btn--primary']) {
    const el = await tab(sel);
    await expect(el, sel).toHaveCSS('outline-style', 'solid');
    await expect(el, sel).toHaveCSS('outline-color', 'rgb(1, 2, 3)');
    await expect(el, sel).toHaveCSS('outline-offset', '2px');
  }

  const faq = await tab('.glass-accordion__item:not(.only-b2b) .glass-accordion__trigger');
  await expect(faq).toHaveCSS('outline-style', 'none');
  await expect(faq).toHaveCSS('box-shadow', /rgb\(1, 2, 3\) 0px 0px 0px 2px inset/);

  const field = await tab('#kontakt input.glass-input');
  await expect(field).toHaveCSS('outline-style', 'none');
  await expect(field).toHaveCSS('box-shadow', /rgb\(1, 2, 3\) 0px 0px 0px 2px/);
});

test('Glas: Karten behalten backdrop-filter im gebauten CSS', async ({ page }) => {
  // Lightning CSS, der Standard-Minifier ab Astro 7, streicht backdrop-filter, wo
  // -webkit-backdrop-filter folgt. Safari merkt das nicht, Chrome zeigt kein Glas mehr,
  // und der Build bleibt grün
  await page.goto('');
  test.skip(await page.locator('html').getAttribute('data-surface') !== null, 'Presets dürfen ohne Blur sein');
  await expect(page.locator('.glass-card').first()).toHaveCSS('backdrop-filter', /blur\(/);
});

test('Glas in der Seite: eigene Flächen sind gebaut wie GlassKits Karten', async ({ page }) => {
  // GlassKit ≥ 1.48.1: Im Dark-Theme zügelt ein Filter die Seite unter dem Glas, damit sich der Text liest, und
  // Licht an der Kante zeigt die Fläche dort, wo die Seite am hellsten ist. Verglichen wird mit den Tokens, im
  // Light-Theme haben sie keinen Wert. Ausgenommen sind Flächen mit eigenem Theme, sie liegen auf einem Bild
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('');
    test.skip(await page.locator('html').getAttribute('data-surface') !== null, 'Presets haben kein Glas');
    const { panes, dims, edge } = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement('i'));
      const read = (prop: string, value: string) => { probe.style.cssText = `${prop}:${value}`; return getComputedStyle(probe).getPropertyValue(prop); };
      const dims = ['pane-dim', 'pane-dim-deep', 'nested-dim'].map((t) => read('backdrop-filter', `var(--gl-${t}, brightness(1))`));
      const edge = read('box-shadow', 'var(--gl-pane-edge, 0 0 transparent)');
      const blurred = (el: Element) => getComputedStyle(el).backdropFilter.includes('blur(');
      const panes = [...document.querySelectorAll('.glass-card, [class*="glw-"]:not([class*="glass-"], [data-theme])')].filter(blurred).map((el) => {
        let on = el.parentElement;
        while (on && !blurred(on)) on = on.parentElement;
        return { cls: el.getAttribute('class')!, filter: getComputedStyle(el).backdropFilter.replace(/^blur\([^)]*\) /, ''), shadow: getComputedStyle(el).boxShadow, onPage: !on };
      });
      return { panes, dims, edge };
    });
    expect(panes.length).toBeGreaterThan(0);
    for (const { cls, filter, shadow, onPage } of panes) {
      expect.soft(dims, `${colorScheme}: ${cls}`).toContain(filter);
      if (onPage) expect.soft(shadow, `${colorScheme}: ${cls}`).toContain(edge);
    }
    if (colorScheme === 'light') expect(dims[0]).toBe('brightness(1)');
    else expect(dims[0]).not.toBe('brightness(1)');
  }
});

test('Forced Colors: eigene Flächen lassen dem System seinen Grund', async ({ page }) => {
  // Im Kontrastmodus machte der Filter aus dem Weiß des Systems ein Grau (GlassKit 1.48.1)
  await page.emulateMedia({ colorScheme: 'dark', forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('');
  const filters = await page.evaluate(() =>
    [...document.querySelectorAll('main [class*="glw-"]:not([class*="glass-"], [data-theme])')]
      .map((el) => getComputedStyle(el).backdropFilter)
      .filter((filter) => filter.includes('blur(')));
  for (const filter of filters) expect.soft(filter).toMatch(/^blur\([^)]*\) brightness\(1\)$/);
});

test('Einblenden: Das Glas sieht die Seite vom ersten Bild an, danach bleibt nichts hängen', async ({ page }) => {
  // Unter einem Element, das nicht voll deckt, sieht backdrop-filter die Seite nicht. Blendete ein Container mit
  // Glas ein, sprängen seine Karten im letzten Moment im Ton (GlassKit ≥ 1.48 dimmt die Seite), und eine
  // Animation mit fill: forwards trennte sie für immer ab. site.js blendet deshalb Fläche für Fläche ein
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) { const a = animate.apply(this, args); a.pause(); return a; };
  });
  await page.goto('');
  const read = (scope: string) => page.evaluate((scope) => {
    const style = (el: Element) => getComputedStyle(el);
    const glass = (el: Element) => style(el).backdropFilter.includes('blur(');
    const ground = (el: Element) => glass(el) || style(el).backgroundImage !== 'none' || style(el).backgroundColor !== 'rgba(0, 0, 0, 0)';
    const panes = [...document.querySelectorAll<HTMLElement>(`${scope}, ${scope} *`)].filter((el) => el.offsetParent && glass(el));
    // Nur was unmittelbar auf der Seite liegt: Glas auf einer Fläche sieht diese Fläche
    const onPage = panes.map((el) => {
      const above: Element[] = [];
      for (let x = el.parentElement; x; x = x.parentElement) { if (x.matches('main')) return { el, above }; if (ground(x)) break; above.push(x); }
      return null;
    }).filter((x) => x !== null);
    return {
      panes: onPage.length,
      starts: onPage.filter(({ el }) => style(el).opacity === '0').length,
      cutOff: onPage.flatMap(({ above }) => above.filter((x) => Number(style(x).opacity) < 1).map((x) => x.className)),
      left: panes.flatMap((el) => { const all = []; for (let x: Element | null = el; x; x = x.parentElement) all.push(...x.getAnimations()); return all; })
        .filter((a) => 'opacity' in ((a.effect as KeyframeEffect).getKeyframes()[0] ?? {})).length,
    };
  }, scope);
  const finish = () => page.evaluate(() => document.getAnimations().forEach((a) => { if (a.effect!.getComputedTiming().endTime !== Infinity) a.finish(); }));

  for (const [scope, start] of [
    // Alle Blöcke auf einmal ins Bild holen, der Beobachter zieht unten 8 % ab
    ['.reveal', async () => {
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: page.viewportSize()!.width, height: Math.round(height * 1.25) });
      await expect(page.locator('.reveal:not(.in):visible')).toHaveCount(0);
    }],
    ['.glw-hero .only-b2b', () => page.locator('[data-audience-btn="b2b"]:visible').first().click()],
  ] as const) {
    await start();
    const first = await read(scope);
    expect(first.panes, scope).toBeGreaterThan(1);
    expect(first.starts, scope).toBe(first.panes);
    expect(first.cutOff, scope).toEqual([]);
    await finish();
    const last = await read(scope);
    expect(last, scope).toMatchObject({ panes: first.panes, starts: 0, cutOff: [], left: 0 });
  }
});

test('Header: Das Glas dimmt die Seite, seine Kinder sehen sie, Text nimmt den Ton dafür', async ({ page }) => {
  // GlassKit ≥ 1.46: Was schwebt, deckt nicht ab, es dimmt, was darunter durchläuft. Das Glas liegt
  // auf ::before: Ein Filter am Header selbst — oder ein view-transition-name — schnitte das Glas des
  // Sprachmenüs darin von der Seite ab. Es stünde dann ohne Unschärfe auf dem Inhalt
  await page.goto('');
  test.skip(await page.locator('html').getAttribute('data-surface') !== null, 'Presets haben kein Glas');
  await page.addStyleTag({ content: ':root { --gl-color-text-muted-on-float: rgb(1, 2, 3); }' });
  const header = page.locator('.glw-header');
  const glass = (prop: string) => header.evaluate((el, p) => getComputedStyle(el, '::before').getPropertyValue(p), prop);
  const lang = page.locator('.glw-lang a:not([aria-current])').first();
  expect(await glass('opacity')).toBe('0');
  await expect(lang).not.toHaveCSS('color', 'rgb(1, 2, 3)');

  await page.evaluate(() => window.scrollTo(0, 600));
  await expect(header).toHaveClass(/is-scrolled/);
  await expect.poll(() => glass('opacity')).toBe('1');
  expect(await glass('backdrop-filter')).toMatch(/^blur\(.+\) contrast\(.+\) brightness\(.+\) saturate\(.+\)$/);
  for (const prop of ['backdrop-filter', 'filter', 'view-transition-name']) await expect(header, prop).toHaveCSS(prop, 'none');
  await expect(lang).toHaveCSS('color', 'rgb(1, 2, 3)');
});

test('Transparenz reduzieren: Header deckend, nichts verschwimmt', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await page.goto('');
  await page.evaluate(() => window.scrollTo(0, 600));
  const seen = await page.evaluate(() => {
    const blurs = (v: string) => v !== 'none' && !/^blur\(0px\)( brightness\(1\))?$/.test(v);
    return {
      grund: getComputedStyle(document.querySelector('.glw-header')!, '::before').backgroundColor,
      verschwommen: [...document.querySelectorAll('body *')].filter((e) => blurs(getComputedStyle(e).backdropFilter)).length,
    };
  });
  expect(seen.verschwommen).toBe(0);
  expect(seen.grund, 'ohne Alphakanal').not.toMatch(/\/|rgba\(/);
});

test('Gedämpfter Text auf Glas folgt --gl-color-text-muted-on-glass, auf der Seite nicht', async ({ page }) => {
  // Glas ist im Dark-Theme heller als die Seite (GlassKit 1.45)
  const tone = ':root { --gl-color-text-muted-on-glass: rgb(1, 2, 3); }';
  await page.goto('');
  await page.addStyleTag({ content: tone });
  for (const sel of ['.glw-feature p', '.glw-step p', '.glw-plan__tagline', '.glw-plan li', '.glw-case p', '.glw-lead', '.glw-seg__btn[aria-pressed="false"]']) {
    await expect(page.locator(sel).first(), sel).toHaveCSS('color', 'rgb(1, 2, 3)');
  }
  await expect(page.locator('.glw-footer__claim').first()).not.toHaveCSS('color', 'rgb(1, 2, 3)');
  for (const [path, sel] of [['blog/', '.glw-post-card p'], ['impressum/', '.glw-prose p']]) {
    await page.goto(path);
    if (path === 'blog/') await plainPost(page);
    await page.addStyleTag({ content: tone });
    await expect(page.locator(sel).first(), path).toHaveCSS('color', 'rgb(1, 2, 3)');
  }
});

test('Icons in Primary-Buttons sind Linien wie in den anderen Buttons', async ({ page }) => {
  // Seit GlassKit 1.45; ein volles Icon trägt glass-icon--fill (npm run check:markup)
  await page.goto('');
  const icons = page.locator('.glw-hero .glass-btn--primary svg:not(.glass-icon--fill)');
  expect(await icons.count()).toBeGreaterThan(1);
  for (const icon of await icons.all()) {
    await expect(icon).toHaveCSS('fill', 'none');
    await expect(icon).toHaveCSS('stroke-width', '2px');
  }
});

test('Kontaktformular: Hinweis bei fehlenden Pflichtfeldern, danach Demo-Versand', async ({ page }) => {
  await page.goto('');
  const status = page.locator('#contactStatus');
  await expect(status).toBeHidden();

  // Leer abschicken: die native Validierung blockiert den Submit —
  // der Click-Handler muss die Inline-Meldung zeigen.
  await page.locator('#kontakt [type="submit"]').click();
  await expect(status).toBeVisible();
  await expect(status).toHaveClass(/glw-status--error/);
  await expect(status).toContainText('Pflichtfelder');

  await page.locator('#cf-name').fill('Test Person');
  await page.locator('#cf-email').fill('test@example.com');
  await page.locator('#cf-message').fill('Testnachricht');
  // Über die Rolle anhaken: seit GlassKit 1.20.0 liegt das unsichtbare Input
  // über dem Kästchen und nimmt den Klick selbst — ein Klick auf
  // .glass-checkbox__box würde von ihm abgefangen.
  const consent = page.locator('#kontakt').getByRole('checkbox');
  await consent.check();
  await expect(consent).toBeChecked();
  await page.locator('#kontakt [type="submit"]').click();
  await expect(status).toContainText('Demo-Modus');
  await expect(status).not.toHaveClass(/glw-status--error/);
});

test('Kontaktformular: Beim Senden dreht ein Ring, der Fokus bleibt, ein zweites Absenden zählt nicht', async ({ page }) => {
  // Bis Template 1.8.1 sperrte das Skript den Button mit disabled, und der Browser nahm ihm den Fokus
  await page.goto('');
  let requests = 0;
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/formular-test', async (route) => {
    requests++;
    await held;
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.locator('[data-contact-form]').evaluate((form) => form.setAttribute('action', '/formular-test'));
  await page.locator('#cf-name').fill('Test Person');
  await page.locator('#cf-email').fill('test@example.com');
  await page.locator('#cf-message').fill('Testnachricht');
  await page.locator('#kontakt').getByRole('checkbox').check();

  const submit = page.locator('#kontakt [type="submit"]');
  await submit.focus();
  await page.keyboard.press('Enter');
  await expect(submit).toHaveAttribute('aria-busy', 'true');
  await expect(submit).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  release();
  await expect(page.locator('#contactStatus')).toHaveClass(/glw-status--success/);
  await expect(submit).not.toHaveAttribute('aria-busy');
  await expect(submit).not.toHaveAttribute('aria-disabled');
  await expect(submit).toBeFocused();
  expect(requests).toBe(1);
});

test('EN: Pflichtfeld-Hinweis nutzt data-msg-invalid', async ({ page }) => {
  await page.goto('en/');
  await page.locator('#contact [type="submit"]').click();
  const status = page.locator('#contactStatus');
  await expect(status).toBeVisible();
  await expect(status).toContainText('required fields');
});

test('Mobile-Menü öffnet, navigiert und schließt', async ({ page }) => {
  test.skip(test.info().project.name !== 'mobile', 'Burger-Menü existiert nur mobil');
  await page.goto('');

  await page.locator('.glw-mobilenav__toggle').click();
  const blogLink = page.locator('.glw-mobilenav__panel a', { hasText: 'Blog' });
  await expect(blogLink).toBeVisible();

  await blogLink.click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page.locator('.glw-mobilenav__panel a').first()).toBeHidden();
});

test('Sprach-Umschalter: DE → EN → DE', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');

  await page.locator('.glw-lang a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1.only-b2c')).toContainText('Your documents');

  await page.locator('.glw-lang a[lang="de"]').click();
  await expect(page).toHaveURL(String(test.info().project.use.baseURL));
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
});

test('Sprach-Umschalter erhält die Unterseite', async ({ page }) => {
  await page.goto('impressum/');
  await expect(page.locator('.glw-lang a[lang="en"]')).toHaveAttribute('href', /\/en\/impressum\/$/);
  await page.locator('.glw-lang a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/impressum\/$/);
  await expect(page.locator('h1')).toContainText('Imprint');
});

test('hreflang: Alternates auf übersetzten Seiten, keine im Blog', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

  await page.goto('blog/');
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  // Blog ist nicht übersetzt: der Umschalter fällt auf die EN-Startseite zurück
  // (auf den sichtbaren DE-Zweig scopen — untranslated Seiten rendern beide Header)
  await expect(page.locator('.glw-i18n--de .glw-lang a[lang="en"]')).toHaveAttribute('href', /\/en\/$/);
});

test('EN: Anker-Navigation von Unterseite', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'Desktop-Nav ist mobil ausgeblendet');
  await page.goto('en/impressum/');
  await page.locator('.glw-nav a', { hasText: 'Pricing' }).click();
  await expect(page).toHaveURL(/\/en\/#pricing$/);
  await expect(page.locator('#pricing')).toBeVisible();
});

test.describe('Ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('B2C sichtbar, Reveals sichtbar, FAQ aufgeklappt', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('h1.only-b2c')).toBeVisible();
    await expect(page.locator('h1.only-b2b')).toBeHidden();
    // Ohne html.js darf nichts per Reveal-Opacity versteckt sein
    await expect(page.locator('.reveal').first()).toHaveCSS('opacity', '1');
    // is-scrolled setzt nur JS: Ohne steht die Glasleiste des Headers immer
    await expect(page.locator('.glw-header')).toHaveCSS('content', '""', { pseudo: 'before' });
    await expect(page.locator('.glw-header')).toHaveCSS('opacity', '1', { pseudo: 'before' });
    // FAQ-Antworten sind ohne JS vollständig ausgeklappt — alle der Standardansicht, nicht nur
    // die erste: die ist schon im Markup offen und bewies nichts (GlassKit 1.30 klappt per Grid
    // zu). B2B-Fragen sind ohne JS bewusst verborgen, B2C ist der Standard.
    const answers = page.locator('.glass-accordion__item:not(.only-b2b) .glass-accordion__content');
    const count = await answers.count();
    expect(count).toBeGreaterThan(1);
    for (let i = 0; i < count; i++) await expect(answers.nth(i)).toBeVisible();
  });

  test('Druck ohne JS: dunkle Schrift auch bei dunkler OS-Präferenz', async ({ page }) => {
    // Der Light-Spiegel gilt auch für @media print — ohne ihn gäbe es helle Schrift auf Papier
    await page.emulateMedia({ colorScheme: 'dark', media: 'print' });
    await page.goto('datenschutz/');
    // Dunkle Light-Schrift (Alpha folgt GlassKits gedämpftem Text, seit 1.31 0.68)
    await expect(page.locator('.glw-prose p').first()).toHaveCSS('color', /^rgba\(26, 42, 54, /);
  });

  test('Marke ohne JS: Was brand.css in :root setzt, gilt auch im Hellen', async ({ page }) => {
    // brand.css lädt zuletzt. Bis Template 1.9.1 gewann der Light-Spiegel trotzdem, und die Seite nahm ohne
    // JavaScript GlassKits Farben an. Geprüft mit einem Token, das Marken selten setzen
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>:root{--gl-color-success:#010203}</style></head>') });
    });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('');
    await expect(page.locator('html')).toHaveCSS('--gl-color-success', '#010203');
    await expect(page.locator('html')).toHaveCSS('--gl-color-text', '#1a2a36'); // der Spiegel gilt weiter
  });

  for (const [surface, expected] of [
    ['solid', /color-mix\(in srgb, #ffffff 50%, #f0f4f8\)/],
    ['tint', /color-mix\(in srgb, #1a2a36 4%, transparent\)/],
  ] as const) {
    test(`Oberflächen-Preset ${surface} ohne JS: der Spiegel folgt data-surface`, async ({ page }) => {
      // data-surface fest ins <html> schreiben, wie ein Projekt es in BaseLayout setzen würde
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.continue();
        const res = await route.fetch();
        const body = (await res.text()).replace(/<html([^>]*)>/, `<html$1 data-surface="${surface}">`);
        await route.fulfill({ response: res, body });
      });
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto('');
      // Light-Wert des Presets statt des Glas-Spiegels (rgba(255, 255, 255, .5))
      await expect(page.locator('html')).toHaveCSS('--gl-surface-1', expected);
    });
  }
});

test('Druck: Light-Theme fürs Papier, Skip-Link ausgeblendet', async ({ page }) => {
  await page.goto('datenschutz/');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.glw-skip')).toBeHidden();
  // Fixiert wiederholte sich der Header auf jeder Druckseite und überdeckte ab Seite 2 den Inhalt (Issue #20)
  await expect(page.locator('.glw-header')).toHaveCSS('position', 'absolute');
});

test('Druck: Auch ohne Scrollen und Klicken steht alles auf dem Blatt', async ({ page }) => {
  // Bis Template 1.9.1 blieb jeder Block leer, zu dem noch niemand gescrollt hatte. Mit Bewegung, denn unter
  // "reduce" ist nichts ausgeblendet. 718 px ist A4 mit 1 cm Rand
  await page.setViewportSize({ width: 718, height: 1047 });
  for (const path of ['', 'en/', 'impressum/']) {
    await page.emulateMedia({ media: 'screen', reducedMotion: 'no-preference' });
    await page.goto(path);
    const audience = page.locator('[data-audience-btn="b2b"]:visible').first();
    if (await audience.count()) await audience.click(); // Druck mitten im Einblenden
    await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference' });
    await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
    const found = await page.evaluate(() => {
      const shown = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter((el) => el.offsetParent);
      const names = (els: HTMLElement[]) => els.map((el) => el.className || el.tagName);
      return {
        unsichtbar: names(shown('.reveal, .reveal *, .only-b2b').filter((el) => getComputedStyle(el).opacity === '0' && !el.matches('input'))),
        verschoben: names(shown('.reveal').filter((el) => getComputedStyle(el).transform !== 'none')),
        zugeklappt: shown('.glass-accordion__content').filter((el) => el.offsetHeight < 40).length,
        ohneFarbe: names(shown('.glw-glint, .glw-stat__num, .glw-case__metric').filter((el) => /, 0\)$/.test(getComputedStyle(el).color))),
        abgeschnitten: names(shown('.glw-node').filter((el) => { const r = el.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; })),
        // Der Header liegt im Druck oben auf Seite 1, die erste Sektion hält Abstand
        verdeckt: names(shown('h1').filter((el) => el.getBoundingClientRect().top < shown('.glw-header')[0].getBoundingClientRect().bottom)),
      };
    });
    expect(found, path || '/').toEqual({ unsichtbar: [], verschoben: [], zugeklappt: 0, ohneFarbe: [], abgeschnitten: [], verdeckt: [] });
  }
});

test('RSS-Feed, Sitemap und llms.txt sind erreichbar', async ({ request }) => {
  const rss = await request.get('rss.xml');
  expect(rss.status()).toBe(200);
  expect(await rss.text()).toContain('<rss');

  const sitemap = await request.get('sitemap-index.xml');
  expect(sitemap.status()).toBe(200);

  const llms = await request.get('llms.txt');
  expect(llms.status()).toBe(200);
  const llmsBody = await llms.text();
  expect(llmsBody).toContain('# LUMEN');
  expect(llmsBody).toContain('## Blog-Artikel');
});

test('Unbekannte URL liefert die 404-Seite', async ({ page }) => {
  const res = await page.goto('diese-seite-gibt-es-nicht/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('.glw-i18n--de h1')).toBeVisible();
  await expect(page.locator('.glw-i18n--en h1')).toBeHidden();
});

test('404 unter /en/ zeigt den englischen Zweig', async ({ page }) => {
  const res = await page.goto('en/diese-seite-gibt-es-nicht/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('data-path-lang', 'en');
  await expect(page.locator('.glw-i18n--en h1')).toBeVisible();
  await expect(page.locator('.glw-i18n--de h1')).toBeHidden();
  // Die 404 enthält beide Sprachzweige, also zwei Header. Bis Template 1.9.1 bediente das Skript nur den ersten:
  // Unter /en/ lag die Navigation beim Scrollen ohne Glas auf dem Inhalt, und ESC schloss das Menü nicht
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
  await page.evaluate(() => scrollTo(0, 60));
  await expect(page.locator('.glw-i18n--en .glw-header')).toHaveClass(/is-scrolled/);
  if (test.info().project.name !== 'mobile') return;
  const menu = page.locator('.glw-i18n--en .glw-mobilenav');
  await menu.locator('summary').click();
  await expect(menu).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open');
});
